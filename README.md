# 베이비로그 (BabyLog)

임신 주수 계산, 4~40주차 태아 성장 일러스트, 시기별 산모 주의사항, 체크리스트, 사진·영상 임신 일기를 기록하고 가족과 공유할 수 있는 모바일 웹앱입니다.

- **웹앱 주소**: https://beom403.github.io/babylog/

---

## 구글 드라이브 가족 공유 동기화 설정 가이드

로컬 브라우저 캐시(`localStorage` + `IndexedDB`)로 빠르게 동작하면서, **Google Apps Script + 구글 드라이브 공유 폴더**를 통해 부부·가족 여러 명이 같은 기록과 사진·영상을 실시간에 가깝게 공유할 수 있습니다.

### 1단계: 구글 드라이브 공유 폴더 만들기 (선택)
1. Google Drive에서 가족과 공유할 폴더(예: `BabyLog_Shared`)를 만듭니다.
2. 폴더를 우클릭 → **공유**로 가족 구글 계정을 추가하면, 가족들도 드라이브 앱에서 `photos`, `videos` 폴더 안의 일기 사진과 영상을 직접 볼 수 있습니다.
3. 폴더 주소창(`https://drive.google.com/drive/folders/여기가_폴더_ID`)에서 **폴더 ID**를 복사해 둡니다. *(생략하면 자동으로 `BabyLog_Shared` 폴더가 생성됩니다.)*

### 2단계: Google Apps Script 배포 (1회만 진행)
1. [Google Apps Script](https://script.google.com)에 접속해 **새 프로젝트**를 만듭니다.
2. 편집기에 이 저장소의 [`gas/Code.gs`](gas/Code.gs) 내용을 모두 복사해 붙여넣습니다.
3. 상단 `CONFIG`에서 다음 값을 수정하고 저장(`Ctrl+S` / `Cmd+S`)합니다.
   - `FAMILY_PIN`: 가족만 아는 공유 암호 (예: `'lumi2027safe!'`, **기본값 `'babylog1234'`는 보안상 차단되므로 반드시 변경하세요**)
   - `FOLDER_ID`: 1단계에서 복사한 공유 폴더 ID *(비워두면 자동 생성)*
4. 우측 상단 **배포 → 새 배포**를 클릭합니다.
   - **유형 선택**: `웹 앱`
   - **다음 사용자 권한으로 실행**: `나 (본인 이메일)`
   - **액세스 권한이 있는 사용자**: `모든 사용자` *(앱에서 가족 공유 암호 PIN으로 인증합니다)*
5. **배포**를 누르고 구글 드라이브 권한 승인 팝업이 뜨면 **고급 → 프로젝트로 이동 → 허용**을 선택합니다.
6. 발급된 **웹 앱 URL**(`https://script.google.com/macros/s/.../exec`)을 복사합니다.

> **기존 사용자 업데이트 안내**: 이미 Google Apps Script를 배포해 사용 중이라면, 최신 [`gas/Code.gs`](gas/Code.gs)로 코드를 교체한 뒤 **배포 → 배포 관리 → 수정(✏️) → 새 버전 → 배포**를 눌러야 영상 업로드/재생 동기화가 동작합니다.

### 3단계: 베이비로그 앱에 연결 & 가족 초대
1. 베이비로그 우측 상단 **설정(⚙️) → 구글 드라이브 가족 공유 동기화**에 **웹 앱 URL**과 **가족 공유 암호(PIN)** 를 입력하고 **저장 및 지금 동기화**를 누릅니다.
2. 배우자·가족 폰에는 일일이 URL을 입력할 필요 없이 **가족 초대 링크 복사** 버튼을 눌러 카카오톡 등으로 보내기만 하면, 링크를 여는 순간 자동으로 연결됩니다.

---

## Google Apps Script 자동 배포 설정 (선택 · 최초 1회)

GitHub Actions 워크플로우([`.github/workflows/deploy-gas.yml`](.github/workflows/deploy-gas.yml))를 연결해 두면, 앞으로 `main` 브랜치에서 [`gas/Code.gs`](gas/Code.gs)가 변경될 때마다 **기존 웹 앱 URL을 그대로 유지한 채** 새 버전을 자동으로 배포합니다.

> **사전 조건**: 최초 1회는 Google Apps Script 편집기에서 웹 앱 배포 및 Google Drive 권한 허용을 완료해 두셔야 합니다.

### 1. Google Apps Script API 켜기
1. [Google Apps Script 사용자 설정](https://script.google.com/home/usersettings)에 접속합니다.
2. **Google Apps Script API** 항목을 **사용**으로 켭니다.

### 2. Google OAuth 인증 파일(`.clasprc.json`) 발급 (PC에서 1회)
1. Node.js가 설치된 PC 터미널에서 아래 명령을 실행하고 Google 계정 로그인을 허용합니다.
   ```bash
   npx @google/clasp login
   ```
2. 생성된 `.clasprc.json` 파일의 **전체 내용(JSON)** 을 복사합니다.
   - **macOS / Linux**: `cat ~/.clasprc.json`
   - **Windows PowerShell**: `Get-Content "$env:USERPROFILE\.clasprc.json"`
3. 보안을 위해 복사가 끝난 뒤 내 PC의 `~/.clasprc.json` 파일은 삭제하셔도 됩니다.

### 3. Apps Script 스크립트 ID 확인
1. Google Apps Script 프로젝트 화면 좌측 **프로젝트 설정(⚙️) → ID → 스크립트 ID** 값을 복사합니다. *(또는 편집 화면 주소 `https://script.google.com/home/projects/<여기가_스크립트_ID>/edit` 전체를 그대로 입력해도 자동 인식됩니다.)*
2. 주의: `/macros/s/AKfycb.../exec` 웹 앱 URL은 스크립트 ID가 아닙니다.

### 4. GitHub Repository Secrets 등록
GitHub 저장소 상단 **Settings → Secrets and variables → Actions → New repository secret** 에서 아래 항목을 추가합니다.

| 시크릿 이름 | 필수 여부 | 입력 값 설명 |
|---|---|---|
| `CLASPRC_JSON` | **필수** | 2단계에서 복사한 `.clasprc.json` 전체 JSON 문자열 |
| `GAS_SCRIPT_ID` | **필수** | 3단계에서 복사한 **스크립트 ID** 또는 프로젝트 편집 URL |
| `GAS_FAMILY_PIN` | 선택 *(권장)* | 가족 공유 암호(PIN). 비워두면 Apps Script에 이미 설정된 기존 `FAMILY_PIN`을 자동으로 유지합니다. |
| `GAS_DEPLOYMENT_ID` | 선택 | 업데이트할 기존 **웹 앱 URL**(`https://script.google.com/macros/s/AKfycb.../exec`) 또는 배포 ID(`AKfycb...`). 비워두면 활성 웹 앱 배포를 자동 탐색해 기존 URL을 유지합니다. |
| `GAS_FOLDER_ID` | 선택 | 구글 드라이브 공유 폴더 ID 또는 폴더 URL. 비워두면 Apps Script에 이미 설정된 기존 `FOLDER_ID`를 유지합니다. |

### 5. 첫 자동 배포 실행
1. GitHub 저장소 상단 **Actions → Deploy Google Apps Script → Run workflow** 를 눌러 첫 업데이트를 실행합니다.
2. 이후 [`gas/`](gas/) 파일이 업데이트되면 자동으로 새 버전이 반영되며, 앱에 이미 입력한 웹 앱 URL은 바뀌지 않습니다.

---

### 주요 동작 방식
- **로컬 우선(Local-first) + 백그라운드 동기화**: 앱을 열 때 로컬 캐시로 즉시 화면을 표시하고, 백그라운드에서 구글 드라이브와 자동 병합합니다.
- **동시 수정 충돌 방지**: 할 일·일기·설정 각각에 ID와 수정 시각(`updatedAt`)을 기록하며, 서버(`LockService`)와 앱 양쪽에서 항목 단위로 병합합니다.
- **사진·영상 저장 최적화**: 일기당 사진·영상 합계 최대 4개(영상은 파일당 최대 25MB)까지 첨부할 수 있습니다. 동기화 시 사진은 드라이브 `photos/` 폴더에, 영상은 `videos/` 폴더에 원본 파일로 업로드되며, 기기 내에서는 용량 제한이 넉넉한 `IndexedDB`에 캐시되어 `localStorage` 5MB 한계를 넘지 않습니다.
