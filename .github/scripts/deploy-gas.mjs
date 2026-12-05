import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';

const INSECURE_DEFAULT_PINS = new Set(['babylog1234', '1234', '0000', 'password']);

function appendStepSummary(env, markdown) {
  const summaryPath = String(env?.GITHUB_STEP_SUMMARY || '').trim();
  if (!summaryPath) return;
  fs.appendFileSync(summaryPath, `${markdown.trimEnd()}\n\n`, 'utf8');
}

function maskSecret(value, logger) {
  if (typeof value !== 'string') return;
  if (!value || /[\r\n]/.test(value)) return;
  logger.log(`::add-mask::${value}`);
}

export function parseClaspCredentials(rawJson) {
  const raw = String(rawJson || '').trim();
  if (!raw) {
    throw new Error('CLASPRC_JSON 시크릿이 비어 있습니다.');
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    throw new Error(`CLASPRC_JSON이 올바른 JSON 형식이 아닙니다: ${err.message}`);
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('CLASPRC_JSON 최상위 구조가 JSON 객체가 아닙니다.');
  }

  let clientId = '';
  let clientSecret = '';
  let refreshToken = '';

  // 1. @google/clasp v3: { tokens: { default: { client_id, client_secret, refresh_token } } }
  if (parsed.tokens && typeof parsed.tokens === 'object') {
    const tokenEntry = parsed.tokens.default || Object.values(parsed.tokens).find((v) => v && typeof v === 'object');
    if (tokenEntry) {
      clientId = String(tokenEntry.client_id || tokenEntry.clientId || '').trim();
      clientSecret = String(tokenEntry.client_secret || tokenEntry.clientSecret || '').trim();
      refreshToken = String(tokenEntry.refresh_token || tokenEntry.refreshToken || '').trim();
    }
  }

  // 2. @google/clasp v2: { token: { refresh_token }, oauth2ClientSettings: { clientId, clientSecret } }
  if ((!refreshToken || !clientId || !clientSecret) && parsed.token && parsed.oauth2ClientSettings) {
    clientId = clientId || String(parsed.oauth2ClientSettings.clientId || parsed.oauth2ClientSettings.client_id || '').trim();
    clientSecret = clientSecret || String(parsed.oauth2ClientSettings.clientSecret || parsed.oauth2ClientSettings.client_secret || '').trim();
    refreshToken = refreshToken || String(parsed.token.refresh_token || parsed.token.refreshToken || '').trim();
  }

  // 3. Flat OAuth JSON
  if (!refreshToken || !clientId || !clientSecret) {
    clientId = clientId || String(parsed.client_id || parsed.clientId || '').trim();
    clientSecret = clientSecret || String(parsed.client_secret || parsed.clientSecret || '').trim();
    refreshToken = refreshToken || String(parsed.refresh_token || parsed.refreshToken || '').trim();
  }

  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error(
      'CLASPRC_JSON에 필요한 OAuth 필드(client_id, client_secret, refresh_token)가 없습니다. PC에서 `npx @google/clasp login` 실행 후 생성된 `~/.clasprc.json` 파일 전체 내용을 그대로 등록해 주세요.'
    );
  }

  return { clientId, clientSecret, refreshToken };
}

export function extractScriptId(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) {
    throw new Error('GAS_SCRIPT_ID 시크릿이 비어 있습니다.');
  }

  if (trimmed.includes('/macros/s/') || /^AKfycb/i.test(trimmed)) {
    throw new Error(
      'GAS_SCRIPT_ID에 웹 앱 배포 URL/ID(AKfycb...)가 입력되었습니다. 웹 앱 URL이 아니라 Apps Script 편집기 [프로젝트 설정(⚙️) -> 스크립트 ID] 또는 프로젝트 편집 URL(`https://script.google.com/home/projects/<ID>/edit`)을 입력해 주세요.'
    );
  }

  const urlMatch = trimmed.match(/(?:\/projects\/|\/d\/)([a-zA-Z0-9_-]{15,})/);
  const candidate = urlMatch ? urlMatch[1] : trimmed;

  if (!/^[a-zA-Z0-9_-]{15,}$/.test(candidate)) {
    throw new Error(
      'GAS_SCRIPT_ID 형식이 올바르지 않습니다. Apps Script [프로젝트 설정(⚙️) -> ID -> 스크립트 ID] 또는 프로젝트 URL을 확인해 주세요.'
    );
  }

  return candidate;
}

export function extractDeploymentId(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';

  const urlMatch = trimmed.match(/\/macros\/s\/([a-zA-Z0-9_-]+)/);
  const candidate = urlMatch ? urlMatch[1] : trimmed;

  if (!/^[a-zA-Z0-9_-]{10,}$/.test(candidate)) {
    throw new Error(
      'GAS_DEPLOYMENT_ID 형식이 올바르지 않습니다. 웹 앱 URL(`https://script.google.com/macros/s/AKfycb.../exec`) 또는 배포 ID(`AKfycb...`)를 입력해 주세요.'
    );
  }

  return candidate;
}

export function extractFolderId(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';

  const urlMatch = trimmed.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  return urlMatch ? urlMatch[1] : trimmed;
}

function unescapeJsStringInner(inner) {
  return inner.replace(
    /\\(u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|[nrtbfv0\\'"]|.)/g,
    (_, seq) => {
      if (seq === 'n') return '\n';
      if (seq === 'r') return '\r';
      if (seq === 't') return '\t';
      if (seq === 'b') return '\b';
      if (seq === 'f') return '\f';
      if (seq === 'v') return '\v';
      if (seq === '0') return '\0';
      if (seq === '\\') return '\\';
      if (seq === "'") return "'";
      if (seq === '"') return '"';
      if (seq.startsWith('u') && seq.length === 5) {
        return String.fromCharCode(parseInt(seq.slice(1), 16));
      }
      if (seq.startsWith('x') && seq.length === 3) {
        return String.fromCharCode(parseInt(seq.slice(1), 16));
      }
      return seq;
    }
  );
}

export function extractConfigStringField(source, fieldName) {
  if (typeof source !== 'string' || !source) return '';
  const escapedName = fieldName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`\\b${escapedName}\\s*:\\s*(['"])((?:\\\\.|(?!\\1)[^\\\\])*)\\1`);
  const match = source.match(re);
  if (!match) return '';
  return unescapeJsStringInner(match[2]);
}

export function applyConfigOverrides(codeSource, { familyPin, folderId }) {
  let pinReplaced = false;
  let updated = codeSource.replace(
    /(\bFAMILY_PIN\s*:\s*)(['"])(?:\\.|(?!\2)[^\\])*\2/,
    (_, prefix) => {
      pinReplaced = true;
      return `${prefix}${JSON.stringify(String(familyPin))}`;
    }
  );
  if (!pinReplaced) {
    throw new Error('gas/Code.gs에서 CONFIG.FAMILY_PIN 항목을 찾지 못했습니다.');
  }

  let folderReplaced = false;
  updated = updated.replace(
    /(\bFOLDER_ID\s*:\s*)(['"])(?:\\.|(?!\2)[^\\])*\2/,
    (_, prefix) => {
      folderReplaced = true;
      return `${prefix}${JSON.stringify(String(folderId || ''))}`;
    }
  );
  if (!folderReplaced) {
    throw new Error('gas/Code.gs에서 CONFIG.FOLDER_ID 항목을 찾지 못했습니다.');
  }

  try {
    new vm.Script(updated, { filename: 'Code.gs' });
  } catch (err) {
    throw new Error(`CONFIG 값 주입 후 Code.gs 구문 검사에 실패했습니다: ${err.message}`);
  }

  return updated;
}

export function selectTargetDeployment(deployments) {
  if (!Array.isArray(deployments) || deployments.length === 0) {
    return null;
  }

  const versioned = deployments.filter(
    (d) => Number.isInteger(d?.deploymentConfig?.versionNumber) && d.deploymentConfig.versionNumber > 0
  );
  if (versioned.length === 0) {
    return null;
  }

  const webAppDeployments = versioned.filter(
    (d) => Array.isArray(d.entryPoints) && d.entryPoints.some((ep) => ep.entryPointType === 'WEB_APP')
  );
  const candidates = webAppDeployments.length > 0 ? webAppDeployments : versioned;

  candidates.sort((a, b) => {
    const timeA = Date.parse(a.updateTime || '') || 0;
    const timeB = Date.parse(b.updateTime || '') || 0;
    if (timeB !== timeA) return timeB - timeA;
    return (b.deploymentConfig?.versionNumber || 0) - (a.deploymentConfig?.versionNumber || 0);
  });

  return candidates[0] || null;
}

async function parseJsonResponse(res) {
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }
  return { text, json };
}

function buildApiErrorMessage(res, text, json, contextLabel) {
  const apiMessage = json?.error?.message || text || `HTTP ${res.status}`;
  if (
    res.status === 403 &&
    (/Apps Script API has not been used/i.test(apiMessage) ||
      /User has not enabled the Apps Script API/i.test(apiMessage) ||
      /script\.googleapis\.com/i.test(apiMessage))
  ) {
    return (
      `${contextLabel} 실패 (HTTP 403): Google Apps Script API가 비활성화되어 있습니다.\n` +
      '👉 https://script.google.com/home/usersettings 에 접속해 "Google Apps Script API"를 [사용]으로 켜신 뒤 다시 실행해 주세요.\n' +
      '(직접 생성한 GCP 프로젝트를 사용 중이라면 Google Cloud 콘솔에서도 Apps Script API를 사용 설정해야 합니다.)'
    );
  }
  if (res.status === 404) {
    return (
      `${contextLabel} 실패 (HTTP 404): 프로젝트를 찾을 수 없습니다.\n` +
      '👉 GitHub Secrets의 GAS_SCRIPT_ID가 정확한지, 그리고 `clasp login`으로 로그인한 구글 계정에 해당 프로젝트 편집 권한이 있는지 확인해 주세요.'
    );
  }
  if (res.status === 401) {
    return (
      `${contextLabel} 실패 (HTTP 401): OAuth 인증 토큰이 거부되었습니다.\n` +
      '👉 PC에서 `npx @google/clasp login`을 다시 실행해 최신 `~/.clasprc.json` 내용으로 CLASPRC_JSON 시크릿을 업데이트해 주세요.'
    );
  }
  return `${contextLabel} 실패 (HTTP ${res.status}): ${apiMessage}`;
}

export async function runDeploy(options = {}) {
  const defaultRepoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
  const {
    env = process.env,
    fetchImpl = globalThis.fetch,
    repoRoot = defaultRepoRoot,
    logger = console
  } = options;

  if (typeof fetchImpl !== 'function') {
    throw new Error('fetch API를 사용할 수 없는 Node.js 환경입니다. Node.js 18 이상이 필요합니다.');
  }

  const rawClaspRc = String(env.CLASPRC_JSON || '').trim();
  const rawScriptId = String(env.GAS_SCRIPT_ID || '').trim();

  if (!rawClaspRc || !rawScriptId) {
    const missing = [];
    if (!rawClaspRc) missing.push('CLASPRC_JSON');
    if (!rawScriptId) missing.push('GAS_SCRIPT_ID');

    const isManualDispatch = env.GITHUB_EVENT_NAME === 'workflow_dispatch';
    if (!isManualDispatch) {
      const notice = [
        '## ⏸️ Google Apps Script 자동 배포 대기 중',
        '',
        `아직 필수 GitHub Secret(${missing.map((s) => `\`${s}\``).join(', ')})이 등록되지 않아 이번 \`push\`에서는 Google Apps Script 배포를 건너뛰었습니다.`,
        '',
        '### 1회 초기 설정 방법',
        '1. https://script.google.com/home/usersettings 에서 **Google Apps Script API** 켜기',
        '2. 내 PC에서 `npx @google/clasp login` 실행 후 `~/.clasprc.json` 내용 복사',
        '3. 저장소 **Settings → Secrets and variables → Actions** 에서 `CLASPRC_JSON`, `GAS_SCRIPT_ID` 등록 (자세한 내용은 `README.md` 참고)',
        '4. **Actions → Deploy Google Apps Script → Run workflow** 로 수동 배포 실행'
      ].join('\n');

      appendStepSummary(env, notice);
      logger.log(`ℹ️ 필수 시크릿(${missing.join(', ')})이 아직 등록되지 않아 push 자동 배포를 건너뛰었습니다. (README.md 참고)`);
      return { skipped: true, missing };
    }

    const errorMarkdown = [
      '## ❌ Google Apps Script 수동 배포 실패 — 필수 시크릿 누락',
      '',
      `다음 GitHub Repository Secret이 설정되지 않았습니다: ${missing.map((s) => `\`${s}\``).join(', ')}`,
      '',
      '저장소 **Settings → Secrets and variables → Actions** 에 시크릿을 등록한 뒤 다시 실행해 주세요. (자세한 방법은 `README.md` 참고)'
    ].join('\n');
    appendStepSummary(env, errorMarkdown);
    throw new Error(`필수 GitHub Secret이 누락되었습니다: ${missing.join(', ')}`);
  }

  const { clientId, clientSecret, refreshToken } = parseClaspCredentials(rawClaspRc);
  maskSecret(clientSecret, logger);
  maskSecret(refreshToken, logger);

  const scriptId = extractScriptId(rawScriptId);
  const explicitDeploymentId = extractDeploymentId(env.GAS_DEPLOYMENT_ID);

  // 1. Exchange refresh token for access token
  logger.log('🔑 Google OAuth 액세스 토큰 발급 중...');
  const tokenRes = await fetchImpl('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token'
    }).toString()
  });
  const tokenParsed = await parseJsonResponse(tokenRes);
  if (!tokenRes.ok || !tokenParsed.json?.access_token) {
    const errCode = tokenParsed.json?.error || '';
    const errDesc = tokenParsed.json?.error_description || tokenParsed.text || `HTTP ${tokenRes.status}`;
    const reAuthHint =
      errCode === 'invalid_grant'
        ? '\n👉 리프레시 토큰이 만료되었거나 취소되었습니다. PC에서 `npx @google/clasp login`을 다시 실행한 뒤 CLASPRC_JSON 시크릿을 갱신해 주세요.'
        : '';
    throw new Error(`Google OAuth 토큰 발급 실패 (${errCode || tokenRes.status}): ${errDesc}${reAuthHint}`);
  }
  const accessToken = tokenParsed.json.access_token;
  maskSecret(accessToken, logger);

  const authHeaders = {
    Authorization: `Bearer ${accessToken}`,
    'Content-Type': 'application/json'
  };

  // 2. Fetch existing remote project content to verify API access & preserve remote settings
  const baseUrl = `https://script.googleapis.com/v1/projects/${encodeURIComponent(scriptId)}`;
  logger.log(`📥 Apps Script 프로젝트(${scriptId}) 기존 설정 조회 중...`);
  const contentRes = await fetchImpl(`${baseUrl}/content`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  const contentParsed = await parseJsonResponse(contentRes);
  if (!contentRes.ok) {
    throw new Error(buildApiErrorMessage(contentRes, contentParsed.text, contentParsed.json, '기존 프로젝트 조회'));
  }

  const remoteFiles = Array.isArray(contentParsed.json?.files) ? contentParsed.json.files : [];
  const remoteCodeFile =
    remoteFiles.find((f) => f.type === 'SERVER_JS' && /\bFAMILY_PIN\s*:/.test(f.source || '')) ||
    remoteFiles.find((f) => f.type === 'SERVER_JS' && (f.name === 'Code' || f.name === '코드'));

  const remotePin = remoteCodeFile ? extractConfigStringField(remoteCodeFile.source, 'FAMILY_PIN') : '';
  const remoteFolderId = remoteCodeFile ? extractConfigStringField(remoteCodeFile.source, 'FOLDER_ID') : '';

  // Resolve effective PIN
  const envPin = String(env.GAS_FAMILY_PIN || '').trim();
  let effectivePin = '';
  let pinStatusLabel = '';
  if (envPin) {
    if (INSECURE_DEFAULT_PINS.has(envPin)) {
      throw new Error(
        `GAS_FAMILY_PIN에 보안상 취약한 기본 암호('${envPin}')가 설정되었습니다. 가족만 아는 안전한 암호로 변경해 주세요.`
      );
    }
    effectivePin = envPin;
    pinStatusLabel = 'GitHub Secret (`GAS_FAMILY_PIN`) 적용';
    maskSecret(effectivePin, logger);
  } else if (remotePin && !INSECURE_DEFAULT_PINS.has(remotePin)) {
    effectivePin = remotePin;
    pinStatusLabel = '기존 Apps Script 원격 설정 유지';
    maskSecret(effectivePin, logger);
    logger.log('ℹ️ GAS_FAMILY_PIN 시크릿이 비어 있어 Apps Script에 설정된 기존 FAMILY_PIN을 유지합니다.');
  } else {
    effectivePin = 'babylog1234';
    pinStatusLabel = '⚠️ 기본값(`babylog1234`) — `GAS_FAMILY_PIN` 시크릿 또는 스크립트 속성 설정 권장';
    logger.warn(
      '⚠️ 경고: FAMILY_PIN이 기본값(babylog1234)입니다. GitHub Secrets에 GAS_FAMILY_PIN을 설정하거나 Apps Script 스크립트 속성(FAMILY_PIN)을 등록해 주세요.'
    );
  }

  // Resolve effective FOLDER_ID
  const envFolderId = extractFolderId(env.GAS_FOLDER_ID);
  let effectiveFolderId = '';
  if (envFolderId) {
    effectiveFolderId = envFolderId;
  } else if (remoteFolderId) {
    effectiveFolderId = remoteFolderId;
    logger.log('ℹ️ GAS_FOLDER_ID 시크릿이 비어 있어 Apps Script에 설정된 기존 FOLDER_ID를 유지합니다.');
  }

  // Merge manifest
  const manifestPath = path.join(repoRoot, 'gas', 'appsscript.json');
  const localManifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const remoteManifestFile = remoteFiles.find((f) => f.name === 'appsscript' && f.type === 'JSON');
  let remoteManifest = null;
  if (remoteManifestFile?.source) {
    try {
      remoteManifest = JSON.parse(remoteManifestFile.source);
    } catch {
      remoteManifest = null;
    }
  }

  const mergedManifest = {
    ...localManifest,
    timeZone:
      (remoteManifest && typeof remoteManifest.timeZone === 'string' && remoteManifest.timeZone.trim()) ||
      localManifest.timeZone ||
      'Asia/Seoul',
    dependencies:
      remoteManifest &&
      remoteManifest.dependencies &&
      typeof remoteManifest.dependencies === 'object' &&
      Object.keys(remoteManifest.dependencies).length > 0
        ? remoteManifest.dependencies
        : localManifest.dependencies || {},
    exceptionLogging: 'STACKDRIVER',
    runtimeVersion: 'V8',
    webapp: {
      executeAs: 'USER_DEPLOYING',
      access: 'ANYONE_ANONYMOUS'
    }
  };
  if (remoteManifest && Array.isArray(remoteManifest.oauthScopes) && remoteManifest.oauthScopes.length > 0) {
    mergedManifest.oauthScopes = remoteManifest.oauthScopes;
  }

  // 3. Prepare and validate Code.gs
  const codePath = path.join(repoRoot, 'gas', 'Code.gs');
  const rawCode = fs.readFileSync(codePath, 'utf8');
  const updatedCode = applyConfigOverrides(rawCode, {
    familyPin: effectivePin,
    folderId: effectiveFolderId
  });

  // Preserve unrelated extra helper files if any exist in remote project
  const preservedExtraFiles = remoteFiles.filter(
    (f) =>
      f.name !== 'appsscript' &&
      f.name !== 'Code' &&
      f.name !== '코드' &&
      !/\bfunction\s+doPost\b/.test(f.source || '')
  );

  // 4. Upload project content
  logger.log('📤 Apps Script 소스 코드 업로드 중...');
  const putContentRes = await fetchImpl(`${baseUrl}/content`, {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({
      files: [
        {
          name: 'appsscript',
          type: 'JSON',
          source: JSON.stringify(mergedManifest, null, 2)
        },
        {
          name: 'Code',
          type: 'SERVER_JS',
          source: updatedCode
        },
        ...preservedExtraFiles
      ]
    })
  });
  const putContentParsed = await parseJsonResponse(putContentRes);
  if (!putContentRes.ok) {
    throw new Error(buildApiErrorMessage(putContentRes, putContentParsed.text, putContentParsed.json, '코드 업로드'));
  }

  // 5. Create immutable version
  const shortSha = (String(env.GITHUB_SHA || 'manual').trim() || 'manual').slice(0, 7);
  const deployDescription = `Auto-deploy from GitHub (${shortSha})`;
  logger.log(`🏷️ 새 Apps Script 버전 생성 중 (${deployDescription})...`);

  const versionRes = await fetchImpl(`${baseUrl}/versions`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({ description: deployDescription })
  });
  const versionParsed = await parseJsonResponse(versionRes);
  if (!versionRes.ok || !Number.isInteger(versionParsed.json?.versionNumber)) {
    throw new Error(buildApiErrorMessage(versionRes, versionParsed.text, versionParsed.json, '새 버전 생성'));
  }
  const versionNumber = versionParsed.json.versionNumber;

  // 6. Update existing Web App deployment or create new one
  let deploymentIdToUpdate = explicitDeploymentId;
  let deploymentMode = '';

  if (deploymentIdToUpdate) {
    deploymentMode = 'updated-explicit';
  } else {
    logger.log('🔍 기존 웹 앱 배포 목록 조회 중...');
    const allDeployments = [];
    let pageToken = '';
    do {
      const listUrl = pageToken
        ? `${baseUrl}/deployments?pageToken=${encodeURIComponent(pageToken)}`
        : `${baseUrl}/deployments`;
      const listRes = await fetchImpl(listUrl, {
        method: 'GET',
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      const listParsed = await parseJsonResponse(listRes);
      if (!listRes.ok) {
        throw new Error(buildApiErrorMessage(listRes, listParsed.text, listParsed.json, '배포 목록 조회'));
      }
      if (Array.isArray(listParsed.json?.deployments)) {
        allDeployments.push(...listParsed.json.deployments);
      }
      pageToken = listParsed.json?.nextPageToken || '';
    } while (pageToken);

    const target = selectTargetDeployment(allDeployments);
    if (target?.deploymentId) {
      deploymentIdToUpdate = target.deploymentId;
      deploymentMode = 'updated-existing';
    } else {
      deploymentMode = 'created-new';
    }
  }

  let finalDeploymentRes;
  if (deploymentMode === 'created-new') {
    logger.log(`🚀 새 웹 앱 배포 생성 중 (v${versionNumber})...`);
    const createRes = await fetchImpl(`${baseUrl}/deployments`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        versionNumber,
        manifestFileName: 'appsscript',
        description: deployDescription
      })
    });
    const createParsed = await parseJsonResponse(createRes);
    if (!createRes.ok) {
      throw new Error(buildApiErrorMessage(createRes, createParsed.text, createParsed.json, '새 웹 앱 배포 생성'));
    }
    finalDeploymentRes = createParsed.json || {};
  } else {
    logger.log(`♻️ 기존 웹 앱 배포(${deploymentIdToUpdate})를 버전 v${versionNumber}로 업데이트 중 (URL 유지)...`);
    const updateRes = await fetchImpl(`${baseUrl}/deployments/${encodeURIComponent(deploymentIdToUpdate)}`, {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({
        deploymentConfig: {
          versionNumber,
          manifestFileName: 'appsscript',
          description: deployDescription
        }
      })
    });
    const updateParsed = await parseJsonResponse(updateRes);
    if (!updateRes.ok) {
      throw new Error(buildApiErrorMessage(updateRes, updateParsed.text, updateParsed.json, '웹 앱 배포 업데이트'));
    }
    finalDeploymentRes = updateParsed.json || {};
  }

  const finalDeploymentId = finalDeploymentRes.deploymentId || deploymentIdToUpdate || '';
  const webAppEntry = Array.isArray(finalDeploymentRes.entryPoints)
    ? finalDeploymentRes.entryPoints.find((e) => e.entryPointType === 'WEB_APP')
    : null;
  const webAppUrl =
    webAppEntry?.webApp?.url ||
    (finalDeploymentId ? `https://script.google.com/macros/s/${finalDeploymentId}/exec` : '');

  const modeLabel =
    deploymentMode === 'created-new'
      ? '신규 웹 앱 배포 생성'
      : '기존 웹 앱 URL 그대로 유지하며 업데이트 완료';

  const summaryMarkdown = [
    '## ✅ Google Apps Script 자동 배포 완료',
    '',
    `- **스크립트 ID**: \`${scriptId}\``,
    `- **배포 버전**: \`v${versionNumber}\` (\`${shortSha}\`)`,
    `- **배포 방식**: ${modeLabel}`,
    `- **배포 ID**: \`${finalDeploymentId}\``,
    `- **웹 앱 URL**: ${webAppUrl || '(Apps Script 배포 관리에서 확인)'}`,
    `- **FAMILY_PIN**: ${pinStatusLabel}`
  ].join('\n');

  appendStepSummary(env, summaryMarkdown);
  logger.log(`✅ Google Apps Script 배포 완료! 버전 v${versionNumber}, 웹 앱 URL: ${webAppUrl}`);

  return {
    skipped: false,
    scriptId,
    versionNumber,
    deploymentId: finalDeploymentId,
    deploymentMode,
    webAppUrl
  };
}

const isDirectExecution =
  Boolean(process.argv[1]) && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectExecution) {
  runDeploy().catch((err) => {
    console.error(`❌ ${err?.message || err}`);
    process.exit(1);
  });
}
