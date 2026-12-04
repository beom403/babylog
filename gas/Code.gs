/**
 * 베이비로그 (BabyLog) - Google Apps Script 백엔드 (Google Drive 공유 폴더 동기화)
 *
 * [설치 방법]
 * 1. https://script.google.com 에서 새 프로젝트 생성 후 이 코드를 전체 붙여넣기 합니다.
 * 2. 아래 CONFIG의 FAMILY_PIN을 가족만 아는 암호로 변경합니다.
 *    (특정 구글 드라이브 공유 폴더를 지정하려면 FOLDER_ID에 폴더 ID를 입력하세요.
 *     비워두면 내 드라이브에 'BabyLog_Shared' 폴더를 자동 생성합니다.)
 * 3. 상단 [배포] -> [새 배포] -> 유형: [웹 앱]
 *    - 다음 사용자 권한으로 실행: 나(본인 계정)
 *    - 액세스 권한이 있는 사용자: 모든 사용자
 * 4. 배포 후 발급된 웹 앱 URL(https://script.google.com/macros/s/.../exec)을
 *    베이비로그 [설정 -> 구글 드라이브 가족 공유 동기화]에 입력합니다.
 */

const CONFIG = {
  // 가족만 아는 공유 암호 (반드시 원하는 값으로 변경해 주세요!)
  FAMILY_PIN: 'babylog1234',

  // (선택) 기존 구글 드라이브 공유 폴더 ID (URL의 /folders/ 뒤 문자열)
  // 비워두면 내 드라이브 루트에 DEFAULT_FOLDER_NAME 폴더를 자동 생성합니다.
  FOLDER_ID: '',
  DEFAULT_FOLDER_NAME: 'BabyLog_Shared',

  DATA_FILE_NAME: 'babylog_data.json',
  PHOTOS_FOLDER_NAME: 'photos'
};

/**
 * 간단한 상태 확인용 GET 핸들러
 */
function doGet() {
  return jsonResponse({
    ok: true,
    service: 'BabyLog Drive Sync',
    version: 1
  });
}

/**
 * 메인 동기화 POST 핸들러
 * - 브라우저 CORS preflight(OPTIONS)를 피하기 위해 Content-Type: text/plain 으로 JSON 본문을 수신합니다.
 */
function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, error: '요청 본문이 비어 있습니다.' });
    }

    const req = JSON.parse(e.postData.contents);
    if (!req || req.pin !== CONFIG.FAMILY_PIN) {
      return jsonResponse({ ok: false, error: '가족 공유 암호(PIN)가 올바르지 않습니다.' });
    }

    const action = req.action;

    if (action === 'ping') {
      const folder = getOrCreateRootFolder();
      return jsonResponse({
        ok: true,
        folderName: folder.getName(),
        folderUrl: folder.getUrl()
      });
    }

    if (action === 'sync') {
      return handleSync(req.data || null);
    }

    if (action === 'uploadPhoto') {
      return handleUploadPhoto(req);
    }

    if (action === 'getPhoto') {
      return handleGetPhoto(req);
    }

    return jsonResponse({ ok: false, error: '알 수 없는 요청입니다: ' + action });
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: err && err.message ? err.message : String(err)
    });
  }
}

/**
 * JSON 응답 생성 헬퍼
 */
function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * 루트 공유 폴더 조회 또는 생성
 */
function getOrCreateRootFolder() {
  if (CONFIG.FOLDER_ID && CONFIG.FOLDER_ID.trim()) {
    return DriveApp.getFolderById(CONFIG.FOLDER_ID.trim());
  }
  const it = DriveApp.getFoldersByName(CONFIG.DEFAULT_FOLDER_NAME);
  if (it.hasNext()) {
    return it.next();
  }
  return DriveApp.createFolder(CONFIG.DEFAULT_FOLDER_NAME);
}

/**
 * 사진 하위 폴더(photos) 조회 또는 생성
 */
function getOrCreatePhotosFolder(rootFolder) {
  const it = rootFolder.getFoldersByName(CONFIG.PHOTOS_FOLDER_NAME);
  if (it.hasNext()) {
    return it.next();
  }
  return rootFolder.createFolder(CONFIG.PHOTOS_FOLDER_NAME);
}

/**
 * 드라이브에서 babylog_data.json 읽기
 */
function readRemoteData(rootFolder) {
  const it = rootFolder.getFilesByName(CONFIG.DATA_FILE_NAME);
  if (!it.hasNext()) {
    return { file: null, data: null };
  }
  const file = it.next();
  const text = file.getBlob().getDataAsString('UTF-8');
  if (!text) {
    return { file: file, data: null };
  }
  try {
    return { file: file, data: JSON.parse(text) };
  } catch (e) {
    return { file: file, data: null };
  }
}

/**
 * 드라이브에 babylog_data.json 저장
 */
function writeRemoteData(rootFolder, existingFile, data) {
  const jsonText = JSON.stringify(data, null, 2);
  if (existingFile) {
    existingFile.setContent(jsonText);
    return existingFile;
  }
  return rootFolder.createFile(CONFIG.DATA_FILE_NAME, jsonText, 'application/json');
}

/**
 * LockService 기반 원자적 읽기-병합-쓰기 동기화
 */
function handleSync(clientData) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    const rootFolder = getOrCreateRootFolder();
    const remote = readRemoteData(rootFolder);

    let merged;
    if (!remote.data && clientData) {
      merged = normalizeData(clientData);
      writeRemoteData(rootFolder, remote.file, merged);
    } else if (remote.data && !clientData) {
      merged = normalizeData(remote.data);
    } else if (remote.data && clientData) {
      merged = mergeAppData(normalizeData(remote.data), normalizeData(clientData));
      writeRemoteData(rootFolder, remote.file, merged);
    } else {
      merged = null;
    }

    return jsonResponse({
      ok: true,
      data: merged,
      serverTime: Date.now(),
      folderName: rootFolder.getName(),
      folderUrl: rootFolder.getUrl()
    });
  } finally {
    lock.releaseLock();
  }
}

/**
 * 일기 첨부 사진(base64 Data URL)을 드라이브 photos 폴더에 실제 JPEG 파일로 저장
 */
function handleUploadPhoto(req) {
  const dataUrl = req.dataUrl || '';
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(dataUrl);
  if (!match) {
    return jsonResponse({ ok: false, error: '올바른 이미지 데이터 형식이 아닙니다.' });
  }

  const mimeType = match[1];
  const base64Data = match[2];
  const ext = mimeType.indexOf('png') !== -1 ? 'png' : 'jpg';
  const safeName = (req.filename || ('babylog_' + Date.now())).replace(/[^a-zA-Z0-9._-]/g, '_');
  const finalName = safeName.endsWith('.' + ext) ? safeName : (safeName + '.' + ext);

  const rootFolder = getOrCreateRootFolder();
  const photosFolder = getOrCreatePhotosFolder(rootFolder);

  const bytes = Utilities.base64Decode(base64Data);
  const blob = Utilities.newBlob(bytes, mimeType, finalName);
  const file = photosFolder.createFile(blob);

  return jsonResponse({
    ok: true,
    driveId: file.getId(),
    name: file.getName(),
    size: file.getSize()
  });
}

/**
 * 드라이브 사진 파일을 base64 Data URL로 반환 (공유 폴더 비공개 권한 유지, iOS Safari 호환)
 */
function handleGetPhoto(req) {
  const fileId = (req.fileId || '').trim();
  if (!fileId) {
    return jsonResponse({ ok: false, error: 'fileId가 필요합니다.' });
  }

  const file = DriveApp.getFileById(fileId);
  if (file.isTrashed()) {
    return jsonResponse({ ok: false, error: '삭제된 사진입니다.' });
  }

  // 보안 확인: 요청한 파일이 BabyLog 루트 또는 photos 폴더 안에 있는지 검증
  const rootFolder = getOrCreateRootFolder();
  const photosFolder = getOrCreatePhotosFolder(rootFolder);
  if (!isFileInAllowedFolders(file, [rootFolder.getId(), photosFolder.getId()])) {
    return jsonResponse({ ok: false, error: '접근이 허용되지 않은 파일입니다.' });
  }

  const blob = file.getBlob();
  const mimeType = blob.getContentType() || 'image/jpeg';
  const base64 = Utilities.base64Encode(blob.getBytes());

  return jsonResponse({
    ok: true,
    fileId: fileId,
    dataUrl: 'data:' + mimeType + ';base64,' + base64
  });
}

function isFileInAllowedFolders(file, allowedIds) {
  const parents = file.getParents();
  while (parents.hasNext()) {
    const p = parents.next();
    if (allowedIds.indexOf(p.getId()) !== -1) {
      return true;
    }
  }
  return false;
}

/**
 * 데이터 구조 정규화 및 타임스탬프 기반 항목별 병합 (동시 수정 충돌 방지)
 */
function normalizeData(raw) {
  const d = raw || {};
  const meta = d.meta || {};
  return {
    nickname: typeof d.nickname === 'string' ? d.nickname : '루미',
    edc: typeof d.edc === 'string' ? d.edc : '2027-06-19',
    meta: {
      nicknameUpdatedAt: Number(meta.nicknameUpdatedAt) || 0,
      edcUpdatedAt: Number(meta.edcUpdatedAt) || 0
    },
    tasks: Array.isArray(d.tasks) ? d.tasks.map(function (t) {
      return {
        id: String(t.id),
        trimester: t.trimester || 'early',
        text: String(t.text || ''),
        done: Boolean(t.done),
        deleted: Boolean(t.deleted),
        updatedAt: Number(t.updatedAt) || 0
      };
    }) : [],
    diaries: Array.isArray(d.diaries) ? d.diaries.map(function (item) {
      return {
        id: String(item.id),
        date: String(item.date || ''),
        mood: String(item.mood || '행복'),
        weight: item.weight !== undefined && item.weight !== null ? String(item.weight) : '',
        content: String(item.content || ''),
        photos: Array.isArray(item.photos) ? item.photos : [],
        deleted: Boolean(item.deleted),
        updatedAt: Number(item.updatedAt) || 0
      };
    }) : []
  };
}

function mergeById(listA, listB) {
  const map = {};
  const order = [];

  function upsert(item) {
    if (!item || !item.id) return;
    if (!map[item.id]) {
      map[item.id] = item;
      order.push(item.id);
    } else {
      const prev = map[item.id];
      const prevTs = Number(prev.updatedAt) || 0;
      const nextTs = Number(item.updatedAt) || 0;
      if (nextTs > prevTs) {
        map[item.id] = item;
      } else if (nextTs === prevTs && item.deleted && !prev.deleted) {
        map[item.id] = item;
      }
    }
  }

  (listA || []).forEach(upsert);
  (listB || []).forEach(upsert);

  return order.map(function (id) { return map[id]; });
}

function mergeAppData(remote, client) {
  const rMeta = remote.meta || { nicknameUpdatedAt: 0, edcUpdatedAt: 0 };
  const cMeta = client.meta || { nicknameUpdatedAt: 0, edcUpdatedAt: 0 };

  const useClientNick = (cMeta.nicknameUpdatedAt || 0) >= (rMeta.nicknameUpdatedAt || 0) && (cMeta.nicknameUpdatedAt || 0) > 0;
  const useClientEdc = (cMeta.edcUpdatedAt || 0) >= (rMeta.edcUpdatedAt || 0) && (cMeta.edcUpdatedAt || 0) > 0;

  return {
    nickname: useClientNick ? client.nickname : remote.nickname,
    edc: useClientEdc ? client.edc : remote.edc,
    meta: {
      nicknameUpdatedAt: Math.max(rMeta.nicknameUpdatedAt || 0, cMeta.nicknameUpdatedAt || 0),
      edcUpdatedAt: Math.max(rMeta.edcUpdatedAt || 0, cMeta.edcUpdatedAt || 0)
    },
    tasks: mergeById(remote.tasks, client.tasks),
    diaries: mergeById(remote.diaries, client.diaries)
  };
}
