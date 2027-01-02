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
  // 가족만 아는 공유 암호 (반드시 원하는 값으로 변경해 주세요! 기본값 babylog1234는 보안상 차단됩니다)
  FAMILY_PIN: 'babylog1234',

  // (선택) 기존 구글 드라이브 공유 폴더 ID (URL의 /folders/ 뒤 문자열)
  // 비워두면 내 드라이브 루트에 DEFAULT_FOLDER_NAME 폴더를 자동 생성합니다.
  FOLDER_ID: '',
  DEFAULT_FOLDER_NAME: 'BabyLog_Shared',

  DATA_FILE_NAME: 'babylog_data.json',
  PHOTOS_FOLDER_NAME: 'photos',
  VIDEOS_FOLDER_NAME: 'videos'
};

const INSECURE_DEFAULT_PINS = ['babylog1234', '1234', '0000', 'password'];
const MAX_MEDIA_BYTES = 25 * 1024 * 1024; // 25MB
const MAX_BASE64_LENGTH = Math.ceil((MAX_MEDIA_BYTES * 4) / 3) + 1024;
const ALLOWED_IMAGE_MIMES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
const ALLOWED_VIDEO_MIMES = ['video/mp4', 'video/quicktime', 'video/webm', 'video/3gpp', 'video/ogg', 'video/x-m4v'];
const PIN_LOCKOUT_MAX_FAILS = 5;
const PIN_LOCKOUT_SECONDS = 600; // 10분
const PIN_FAIL_CACHE_KEY = 'babylog_pin_fails';

function getConfiguredPin() {
  try {
    if (typeof PropertiesService !== 'undefined' && PropertiesService.getScriptProperties) {
      const propPin = PropertiesService.getScriptProperties().getProperty('FAMILY_PIN');
      if (propPin && String(propPin).trim()) {
        return String(propPin).trim();
      }
    }
  } catch (e) {}
  return String(CONFIG.FAMILY_PIN || '').trim();
}

function constantTimeEquals(a, b) {
  const strA = String(a || '');
  const strB = String(b || '');
  const maxLen = Math.max(strA.length, strB.length);
  let diff = strA.length ^ strB.length;
  for (let i = 0; i < maxLen; i++) {
    const codeA = i < strA.length ? strA.charCodeAt(i) : 0;
    const codeB = i < strB.length ? strB.charCodeAt(i) : 0;
    diff |= (codeA ^ codeB);
  }
  return diff === 0;
}

function getScriptCacheSafe() {
  try {
    if (typeof CacheService !== 'undefined' && CacheService.getScriptCache) {
      return CacheService.getScriptCache();
    }
  } catch (e) {}
  return null;
}

function isPinLockedOut(cache) {
  if (!cache) return false;
  const raw = cache.get(PIN_FAIL_CACHE_KEY);
  return (Number(raw) || 0) >= PIN_LOCKOUT_MAX_FAILS;
}

function recordPinAttempt(cache, isValid) {
  if (!cache) return;
  if (isValid) {
    if (cache.get(PIN_FAIL_CACHE_KEY)) {
      cache.remove(PIN_FAIL_CACHE_KEY);
    }
    return;
  }
  const prev = Number(cache.get(PIN_FAIL_CACHE_KEY)) || 0;
  cache.put(PIN_FAIL_CACHE_KEY, String(prev + 1), PIN_LOCKOUT_SECONDS);
}

/**
 * 간단한 상태 확인용 GET 핸들러
 */
function doGet() {
  return jsonResponse({
    ok: true,
    service: 'BabyLog Drive Sync',
    version: 2,
    features: ['photo', 'video']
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

    const configuredPin = getConfiguredPin();
    if (!configuredPin || configuredPin.length < 4 || INSECURE_DEFAULT_PINS.indexOf(configuredPin) !== -1) {
      return jsonResponse({
        ok: false,
        error: '보안을 위해 Code.gs의 FAMILY_PIN 기본값(babylog1234)을 가족 전용 암호로 먼저 변경해 주세요.'
      });
    }

    const cache = getScriptCacheSafe();
    if (isPinLockedOut(cache)) {
      return jsonResponse({
        ok: false,
        error: '암호 입력 오류가 반복되어 10분간 잠금되었습니다. 잠시 후 다시 시도해 주세요.'
      });
    }

    const req = JSON.parse(e.postData.contents);
    const providedPin = req && typeof req.pin === 'string' ? req.pin : '';
    const isValidPin = Boolean(providedPin) && constantTimeEquals(providedPin, configuredPin);
    recordPinAttempt(cache, isValidPin);

    if (!isValidPin) {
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

    if (action === 'uploadMedia') {
      return handleUploadMedia(req);
    }

    if (action === 'getMedia') {
      return handleGetMedia(req);
    }

    return jsonResponse({ ok: false, error: '알 수 없는 요청입니다: ' + action });
  } catch (err) {
    if (typeof console !== 'undefined' && console.error) {
      console.error('BabyLog GAS Error:', err);
    }
    return jsonResponse({
      ok: false,
      error: '서버 요청 처리 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.'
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
 * 영상 하위 폴더(videos) 조회 또는 생성
 */
function getOrCreateVideosFolder(rootFolder) {
  const it = rootFolder.getFoldersByName(CONFIG.VIDEOS_FOLDER_NAME);
  if (it.hasNext()) {
    return it.next();
  }
  return rootFolder.createFolder(CONFIG.VIDEOS_FOLDER_NAME);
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
 * MIME 타입에 맞는 안전한 파일 확장자 결정
 */
function resolveMediaExtension(mimeType, filename) {
  const lowerMime = String(mimeType || '').toLowerCase();
  if (lowerMime.indexOf('png') !== -1) return 'png';
  if (lowerMime.indexOf('webp') !== -1) return 'webp';
  if (lowerMime.indexOf('gif') !== -1) return 'gif';
  if (lowerMime.indexOf('image/') === 0) return 'jpg';

  if (lowerMime.indexOf('quicktime') !== -1) return 'mov';
  if (lowerMime.indexOf('webm') !== -1) return 'webm';
  if (lowerMime.indexOf('3gpp') !== -1) return '3gp';
  if (lowerMime.indexOf('ogg') !== -1) return 'ogv';
  if (lowerMime.indexOf('x-m4v') !== -1 || lowerMime.indexOf('m4v') !== -1) return 'm4v';

  const extMatch = /\.([a-zA-Z0-9]{2,5})$/.exec(String(filename || ''));
  if (extMatch) {
    const ext = extMatch[1].toLowerCase();
    if (['mp4', 'mov', 'webm', 'm4v', '3gp', 'ogv'].indexOf(ext) !== -1) {
      return ext;
    }
  }
  return 'mp4';
}

/**
 * 일기 첨부 사진(base64 Data URL)을 드라이브 photos 폴더에 저장 (하위 호환)
 */
function handleUploadPhoto(req) {
  return handleUploadMedia(req);
}

/**
 * 일기 첨부 사진/영상(base64 또는 Data URL)을 드라이브 photos / videos 폴더에 저장
 */
function handleUploadMedia(req) {
  let mimeType = String(req.mimeType || '').trim().toLowerCase();
  let base64Data = typeof req.base64 === 'string' ? req.base64 : '';

  if (!base64Data && typeof req.dataUrl === 'string' && req.dataUrl) {
    const marker = ';base64,';
    const markerIdx = req.dataUrl.indexOf(marker);
    if (req.dataUrl.indexOf('data:') !== 0 || markerIdx === -1) {
      return jsonResponse({ ok: false, error: '올바른 미디어 데이터 형식이 아닙니다.' });
    }
    mimeType = req.dataUrl.slice(5, markerIdx).trim().toLowerCase();
    base64Data = req.dataUrl.slice(markerIdx + marker.length);
  }

  // MIME 파라미터(예: video/webm;codecs=vp8) 제거
  const semiIdx = mimeType.indexOf(';');
  if (semiIdx !== -1) {
    mimeType = mimeType.slice(0, semiIdx).trim();
  }

  const isImage = ALLOWED_IMAGE_MIMES.indexOf(mimeType) !== -1;
  const isVideo = ALLOWED_VIDEO_MIMES.indexOf(mimeType) !== -1;
  if ((!isImage && !isVideo) || !base64Data) {
    return jsonResponse({ ok: false, error: '허용된 이미지(JPG/PNG/WebP/GIF) 또는 영상(MP4/MOV/WebM/3GP/OGG) 형식이 아닙니다.' });
  }

  if (base64Data.length > MAX_BASE64_LENGTH) {
    return jsonResponse({ ok: false, error: '파일 크기는 최대 25MB까지 업로드할 수 있습니다.' });
  }

  if (mimeType === 'image/jpg') {
    mimeType = 'image/jpeg';
  }

  const ext = resolveMediaExtension(mimeType, req.filename);
  const safeName = (req.filename || ('babylog_' + Date.now())).replace(/[^a-zA-Z0-9._-]/g, '_');
  const lowerSafe = safeName.toLowerCase();
  const finalName = lowerSafe.endsWith('.' + ext) ? safeName : (safeName + '.' + ext);

  const bytes = Utilities.base64Decode(base64Data);
  if (!bytes || bytes.length === 0 || bytes.length > MAX_MEDIA_BYTES) {
    return jsonResponse({ ok: false, error: '파일 크기는 최대 25MB까지 업로드할 수 있습니다.' });
  }

  const rootFolder = getOrCreateRootFolder();
  const targetFolder = isVideo ? getOrCreateVideosFolder(rootFolder) : getOrCreatePhotosFolder(rootFolder);

  const blob = Utilities.newBlob(bytes, mimeType, finalName);
  const file = targetFolder.createFile(blob);

  return jsonResponse({
    ok: true,
    driveId: file.getId(),
    name: file.getName(),
    size: file.getSize(),
    mimeType: mimeType,
    mediaType: isVideo ? 'video' : 'image'
  });
}

/**
 * 드라이브 사진 파일을 base64 Data URL로 반환 (공유 폴더 비공개 권한 유지, iOS Safari 호환)
 */
function handleGetPhoto(req) {
  const loaded = loadAllowedDriveMedia(req.fileId);
  if (!loaded.ok) {
    return jsonResponse(loaded);
  }

  return jsonResponse({
    ok: true,
    fileId: loaded.fileId,
    dataUrl: 'data:' + loaded.mimeType + ';base64,' + loaded.base64
  });
}

/**
 * 드라이브 사진/영상 파일을 base64 + mimeType 형태로 반환
 */
function handleGetMedia(req) {
  const loaded = loadAllowedDriveMedia(req.fileId);
  if (!loaded.ok) {
    return jsonResponse(loaded);
  }

  return jsonResponse({
    ok: true,
    fileId: loaded.fileId,
    mimeType: loaded.mimeType,
    base64: loaded.base64,
    size: loaded.size
  });
}

function loadAllowedDriveMedia(rawFileId) {
  const fileId = String(rawFileId || '').trim();
  if (!fileId || !/^[a-zA-Z0-9_-]{3,128}$/.test(fileId)) {
    return { ok: false, error: '유효한 fileId가 필요합니다.' };
  }

  const file = DriveApp.getFileById(fileId);
  if (file.isTrashed()) {
    return { ok: false, error: '삭제된 파일입니다.' };
  }

  // 보안 확인: 요청한 파일이 BabyLog 루트, photos 또는 videos 폴더 안에 있는지 검증
  const rootFolder = getOrCreateRootFolder();
  const photosFolder = getOrCreatePhotosFolder(rootFolder);
  const videosFolder = getOrCreateVideosFolder(rootFolder);
  if (!isFileInAllowedFolders(file, [rootFolder.getId(), photosFolder.getId(), videosFolder.getId()])) {
    return { ok: false, error: '접근이 허용되지 않은 파일입니다.' };
  }

  const blob = file.getBlob();
  const mimeType = blob.getContentType() || 'application/octet-stream';
  const base64 = Utilities.base64Encode(blob.getBytes());

  return {
    ok: true,
    fileId: fileId,
    mimeType: mimeType,
    base64: base64,
    size: file.getSize()
  };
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

function sanitizeIdOrEmpty(val) {
  return String(val || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
}

function sanitizeId(val, fallbackPrefix) {
  const cleaned = sanitizeIdOrEmpty(val);
  if (cleaned) return cleaned;
  return (fallbackPrefix || 'item') + '_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
}

function sanitizeDriveId(val) {
  const s = String(val || '').trim();
  return /^[a-zA-Z0-9_-]{3,128}$/.test(s) ? s : '';
}

function sanitizeDateStr(val, fallback) {
  const s = String(val || '').trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : fallback;
}

function sanitizeTrimester(val) {
  return (val === 'early' || val === 'mid' || val === 'late') ? val : 'early';
}

function sanitizeGender(val) {
  return (val === 'boy' || val === 'girl') ? val : '';
}

function sanitizeSafeImageDataUrl(val) {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim();
  if (!trimmed || trimmed.length > 2 * 1024 * 1024) return '';
  return /^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed) ? trimmed : '';
}

function sanitizeAllowedVideoMime(val) {
  let mime = String(val || '').trim().toLowerCase();
  const semiIdx = mime.indexOf(';');
  if (semiIdx !== -1) mime = mime.slice(0, semiIdx).trim();
  return ALLOWED_VIDEO_MIMES.indexOf(mime) !== -1 ? mime : 'video/mp4';
}

function sanitizeMediaEntry(entry) {
  if (typeof entry === 'string') {
    const safeUrl = sanitizeSafeImageDataUrl(entry);
    return safeUrl || null;
  }
  if (!entry || typeof entry !== 'object') return null;

  if (entry.type === 'video') {
    const driveId = sanitizeDriveId(entry.driveId);
    const localId = sanitizeIdOrEmpty(entry.localId);
    if (!driveId && !localId) return null;
    const out = {
      type: 'video',
      name: String(entry.name || '').slice(0, 120),
      mimeType: sanitizeAllowedVideoMime(entry.mimeType),
      size: Math.max(0, Number(entry.size) || 0),
      duration: Math.max(0, Number(entry.duration) || 0),
      poster: sanitizeSafeImageDataUrl(entry.poster)
    };
    if (driveId) {
      out.driveId = driveId;
    } else if (localId) {
      out.localId = localId;
    }
    return out;
  }

  const driveId = sanitizeDriveId(entry.driveId);
  if (!driveId) return null;
  return {
    driveId: driveId,
    name: String(entry.name || '').slice(0, 120)
  };
}

/**
 * 데이터 구조 정규화 및 타임스탬프 기반 항목별 병합 (동시 수정 충돌 방지)
 */
function normalizeData(raw) {
  const d = raw && typeof raw === 'object' ? raw : {};
  const meta = d.meta && typeof d.meta === 'object' ? d.meta : {};
  return {
    nickname: typeof d.nickname === 'string' && d.nickname.trim() ? d.nickname.trim().slice(0, 40) : '루미',
    gender: sanitizeGender(d.gender),
    edc: sanitizeDateStr(d.edc, '2027-06-19'),
    meta: {
      nicknameUpdatedAt: Math.max(0, Number(meta.nicknameUpdatedAt) || 0),
      genderUpdatedAt: Math.max(0, Number(meta.genderUpdatedAt) || 0),
      edcUpdatedAt: Math.max(0, Number(meta.edcUpdatedAt) || 0)
    },
    tasks: Array.isArray(d.tasks) ? d.tasks.filter(function (t) {
      return t && typeof t === 'object';
    }).map(function (t) {
      return {
        id: sanitizeId(t.id, 't'),
        trimester: sanitizeTrimester(t.trimester),
        text: String(t.text || '').slice(0, 300),
        done: Boolean(t.done),
        deleted: Boolean(t.deleted),
        updatedAt: Math.max(0, Number(t.updatedAt) || 0)
      };
    }) : [],
    diaries: Array.isArray(d.diaries) ? d.diaries.filter(function (item) {
      return item && typeof item === 'object';
    }).map(function (item) {
      const rawWeight = item.weight !== undefined && item.weight !== null ? String(item.weight).trim() : '';
      const safeWeight = /^\d{1,3}(\.\d{1,2})?$/.test(rawWeight) ? rawWeight : '';
      return {
        id: sanitizeId(item.id, 'd'),
        date: sanitizeDateStr(item.date, ''),
        mood: String(item.mood || '행복').slice(0, 20),
        weight: safeWeight,
        content: String(item.content || '').slice(0, 10000),
        photos: Array.isArray(item.photos)
          ? item.photos.map(sanitizeMediaEntry).filter(function (p) { return p !== null; }).slice(0, 4)
          : [],
        deleted: Boolean(item.deleted),
        updatedAt: Math.max(0, Number(item.updatedAt) || 0)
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
  const rMeta = remote.meta || { nicknameUpdatedAt: 0, genderUpdatedAt: 0, edcUpdatedAt: 0 };
  const cMeta = client.meta || { nicknameUpdatedAt: 0, genderUpdatedAt: 0, edcUpdatedAt: 0 };

  const useClientNick = (cMeta.nicknameUpdatedAt || 0) >= (rMeta.nicknameUpdatedAt || 0) && (cMeta.nicknameUpdatedAt || 0) > 0;
  const useClientGender = (cMeta.genderUpdatedAt || 0) >= (rMeta.genderUpdatedAt || 0) && (cMeta.genderUpdatedAt || 0) > 0;
  const useClientEdc = (cMeta.edcUpdatedAt || 0) >= (rMeta.edcUpdatedAt || 0) && (cMeta.edcUpdatedAt || 0) > 0;

  return {
    nickname: useClientNick ? client.nickname : remote.nickname,
    gender: useClientGender ? client.gender : remote.gender,
    edc: useClientEdc ? client.edc : remote.edc,
    meta: {
      nicknameUpdatedAt: Math.max(rMeta.nicknameUpdatedAt || 0, cMeta.nicknameUpdatedAt || 0),
      genderUpdatedAt: Math.max(rMeta.genderUpdatedAt || 0, cMeta.genderUpdatedAt || 0),
      edcUpdatedAt: Math.max(rMeta.edcUpdatedAt || 0, cMeta.edcUpdatedAt || 0)
    },
    tasks: mergeById(remote.tasks, client.tasks),
    diaries: mergeById(remote.diaries, client.diaries)
  };
}
