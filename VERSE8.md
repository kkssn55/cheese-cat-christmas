# 한 층만 더 · Verse8 출품 준비물 최종 점검

> **2026-12-27 갱신 (v3.1)** · 아래 본문은 12/19~12/20 점검 기록이고, 파일 구성은 v3에서 바뀌었습니다.
> - 출품용 ZIP은 잼 전용 브랜치 `claude/one-more-layer-jam-verse8`에서 `bash christmas-jam-only/tower/build.sh <새 폴더>`로 만듭니다. 효과음·환경음·배경음악이 모두 VARCO입니다.
> - 들어가는 파일은 `index.html`, `package.json`, `.gitignore`와 `public/` 아래 `tower.js`·`stats.js`·`rank.js`·`game.js`·`sounds.js`, `assets/`(빵, `cat`, `customers`, `fonts`, `props`, `scene`, `sky`, `treats`, `ui`), 랭킹용 `rank-link.js`와 `server/`입니다. ZIP 약 4.6 MB입니다.
> - **랭킹** · Verse8 공식 안내(`@verse8/mcp` 0.13.0에 들어 있는 leaderboard·gameserver 문서)대로 만들었습니다. 서버 코드는 `server/src/server.ts`에 있고 미리보기나 배포 때 Verse8이 빌드해 올립니다. 문서에 서버 사용료 이야기는 없습니다. 실제 서버에서는 아직 돌려 보지 못했습니다. 미리보기 서버(`-preview`)와 출시 서버의 순위는 따로입니다.
> - `vite build --base ./`(Vite 5.4.21)를 돌려 결과물의 코드와 소리가 원본과 같은 바이트인 것을 확인했습니다. Verse8에 올려 보지는 않았습니다.
> - 표지와 스크린샷은 `prototype/bread-tower/shots/`, 설명 글은 `prototype/bread-tower/SUBMISSION.md`에 있습니다.
> - 마감은 잼 페이지에서 다시 읽었습니다: 2026-12-29 17:00 KST. 참가 신청과 태그 `2026 x mas`가 둘 다 필요합니다.

2026-12-19에 `main`(`7a8cffa`)의 `prototype/bread-tower/`를 기준으로 점검했습니다. 게임 코드·규칙·수치·소리는 바꾸지 않았습니다. 마감은 **2026-12-29 17:00 KST**입니다.

## 하지 않은 것, 하지 않는 것

**냥펭 최종 확인 전에는 아래를 하지 않습니다.** 이번 점검에서도 하지 않았습니다.

- Verse8 프로젝트 생성·임포트·배포·공개
- 태그 `2026 x mas` 등록과 ‘🎄 크리스마스 게임잼에 출품’ 스위치. MCP에서는 태그 `2026-x-mas`도 출품으로 처리되므로 같이 금지합니다.
- 유료 결제·충전, 크레딧을 쓰는 생성(그림·소리·음악)
- 새 규칙·메카닉 추가
- 루트 `index.html` 교체(12/22 판정 전)

## 점검 결과 요약

| 항목 | 결과 |
| --- | --- |
| ZIP으로 묶어 빈 폴더에서 실행 | 통과. 요청 37개 모두 성공, 오류 0, 폴더 밖 요청 0 |
| Verse8 방식 빌드(`bun run build --base ./`) | 통과. 결과물 37개, `index.html`이 원본과 같은 바이트 |
| 설명문(제목·한 줄 소개·조작) | 실제 빌드와 일치 |
| 대표 캡처 4장 | **불일치였음.** 그림 교체 전 화면이라 현재 빌드로 다시 찍어 교체 |
| 12/22 뒤 루트 교체 | 임시 복사본에서 리허설 통과. 절차는 아래 |
| Verse8 웹 화면의 ZIP 임포트 요구 형식 | **미확인.** 공식 문서에 임포트 설명이 없음 |

## 1. ZIP 임포트와 미리보기 절차

### 확인한 사실과 출처

12/19에 아래 세 곳을 읽고 옮겼습니다.

- [공식 Verse8 MCP 안내](https://github.com/planetarium/verse8-mcp#readme): 임포트·미리보기·배포 동작
- [공식 잼 페이지](https://verse8.io/2026-christmas-gamejam): 출품 규칙과 크레딧
- [Verse8 제작 문서](https://docs.verse8.io/docs/guide/editor)(2026-09-17 갱신): 웹 에디터 화면

**잼 페이지에서 확인한 것**

- 태그 `2026 x mas`를 붙여 출시하면 바로 출품됩니다. 웹에서는 출시 마지막 단계의 출품 스위치로도 됩니다. **MCP에서는 `2026-x-mas`도 됩니다.**
- 출품한 게임은 잼에서 뺄 수 없습니다.
- 참가 신청과 태그는 둘 다 필요합니다.
- 주간 잼 크레딧은 매주 월요일에 초기화됩니다. 주간 $50, 4주 합계 $200입니다.
- 「잔액이 $5 이하가 되면 $10까지 채워집니다」라고 적혀 있습니다. 12/18 기록에서는 저장소 작업 중 자동 보충이 되지 않았습니다. 리셋 뒤 잔액으로 확인합니다.
- VARCO Award 심사 기준은 게임에 어울리는 효과음과 환경음입니다. BGM은 참고·가산 요소입니다. 대상은 SMS 인증을 마친 참가자입니다.
- 마감 날짜는 페이지가 접속한 기기 시간으로 그려 주는 값이라 이번에 다시 읽지 못했습니다. 12/29 17:00 KST는 앞선 기록 그대로입니다.

**제작 문서에서 확인한 것**

- 웹 에디터 오른쪽 미리보기 패널의 「Run Preview」로 미리보기를 돌립니다. 「Terminal」 탭에서 빌드 로그를 봅니다.
- 위쪽 「Launch」가 출시입니다. 누르면 Verse8에 올라가 다른 사람이 플레이할 수 있게 됩니다.
- 에디터에서는 AI 응답과 도구 호출마다 크레딧이 듭니다.
- ZIP·프로젝트 임포트의 형식과 비공개 출시에 대한 설명은 문서에 없습니다.

**MCP 안내에서 확인한 것**

- **임포트** · MCP의 `verse8_upload_project`는 웹 에디터의 프로젝트 임포트와 같은 기능입니다.
  - 요청 한도는 95 MB입니다.
  - 실행 전에 올라갈 파일 목록과 크기를 미리 보여 줍니다.
  - `.gitignore`에 적힌 파일, `.env`, `node_modules`, `dist`, `.git`은 올라가지 않습니다.
  - 크레딧을 쓰지 않습니다. 다만 서버가 계정에 크레딧이 있는지는 확인한다고 적혀 있습니다.
  - 올린 프로젝트는 MCP에서 지울 수 없습니다. 미리보기 한 번으로 프로젝트는 하나만 만들어집니다.
- **미리보기** · `verse8_preview`는 프로젝트에서 `bun run dev`를 실행합니다.
- **배포** · `verse8_deploy`는 `bun run build --base ./`로 빌드해 올립니다.
  - 첫 배포에는 제목, 태그, 커버 그림, 릴리스 노트가 필요합니다.
  - **첫 배포는 기본값이 공개(Public)입니다.** `visibility: "Private"`를 주지 않으면 공개됩니다.
  - `dryRun: true`로 실제 배포 없이 내용을 볼 수 있습니다.
  - 커버 그림은 png/jpg/gif/webp 4 MB 이하, 미리보기 영상은 mp4 10 MiB 이하입니다.
  - MCP는 커버를 `image_asset_generate`로 그려 주겠다고 제안합니다. 이 생성은 크레딧을 쓰므로 쓰지 않습니다. 아래 대표 캡처를 커버로 씁니다.

### 여기서 나오는 주의점

- **잔액 $0.00이면 임포트가 거절될 수 있습니다.** 12/21 15:00 KST 크레딧 리셋 뒤에 시도합니다. 거절되면 기다립니다. 결제·충전은 하지 않습니다.
- 「한 층만 더」는 `package.json`이 없는 정적 파일 묶음입니다. Verse8은 `bun run dev`와 `bun run build`를 실행하므로, 이 두 명령이 동작하는 얇은 껍데기가 필요합니다. 게임 파일은 그대로 둡니다.
- 미리보기까지는 공개되지 않습니다. **배포는 비공개(Private)라도 냥펭 확인 뒤에 합니다.** 웹 에디터의 「Launch」는 누르지 않습니다.
- 임포트한 뒤 웹 에디터 채팅에 요청을 보내지 않습니다. 응답마다 크레딧이 듭니다. 미리보기만 돌립니다.

### 출품용 ZIP 만들기 (검증한 구성)

저장소 루트에서 실행합니다. 게임 파일을 복사만 하고, 저장소는 바꾸지 않습니다.

```bash
OUT=/tmp/hancheung-jam && rm -rf $OUT && mkdir -p $OUT/public/assets
```

```bash
(cd prototype/bread-tower && cp index.html $OUT/ && cp tower.js stats.js sounds.js $OUT/public/ && cp -r assets/bread-*.png assets/cat assets/scene assets/customers assets/ui $OUT/public/assets/)
```

```bash
cat > $OUT/package.json <<'EOF'
{
  "name": "hancheung-jam",
  "private": true,
  "type": "module",
  "scripts": { "dev": "vite", "build": "vite build" },
  "devDependencies": { "vite": "^5.4.0" }
}
EOF
```

```bash
printf 'node_modules\ndist\n' > $OUT/.gitignore && (cd $OUT && zip -qr ../hancheung-jam.zip .)
```

- 들어가는 파일: `index.html`, `package.json`, `.gitignore`, `public/` 아래 JS 3개와 그림 33장
- 빠지는 파일: `assets/models/`의 GLB 5개(게임이 읽지 않는 원본 모델), `README.md`, `check.mjs`, `make-sounds.mjs`, `asset-tools/`, `shots/`
- 크기: ZIP 2.4 MB, 풀면 2.9 MB. 95 MB 한도의 3%입니다.
- VARCO 소리는 들어가지 않습니다. 소리는 ElevenLabs 8개와 합성음입니다.

### 올리기 전에 내 컴퓨터에서 미리 보기

```bash
cd /tmp/hancheung-jam && bun install && bun run build --base ./
```

```bash
cd /tmp/hancheung-jam && bun run dev
```

12/19에 확인한 값입니다(bun 1.4.4, Vite 5.4.21, Chromium 폰 세로 360×640).

- `dist/`에 파일 37개가 나옵니다. `index.html`과 JS 3개는 원본과 SHA-256이 같습니다.
- 빌드할 때 「`<script src="sounds.js">` can't be bundled without type="module"」 경고가 3번 나옵니다. 정상입니다. 세 파일은 `public/`에서 그대로 복사됩니다.
- `dist/`를 열어 자동 플레이한 결과는 아래와 같습니다. 조작은 실제 키 입력과 터치로 했습니다.
  - 요청 37개 모두 200, 콘솔·페이지 오류 0
  - 소리 8개 로드(S03, S11~S15, S50, BGM_main)
  - 첫 손님 배달 성공 10층 2198점
  - 결과 카드 1탭 재시작 → 다음 손님 3층. 카운터는 1/1/0에서 2/1/1로 올랐습니다.
  - 일부러 기울인 판은 3층에서 무너지고 무너짐 카드가 나왔습니다.
- 껍데기 없이 원본 파일만 묶은 ZIP도 빈 폴더에서 같은 결과였습니다.

### Verse8에 올려 미리보기 (12/21 리셋 뒤, 냥펭 승인 뒤)

1. 잔액을 확인합니다(`verse8_credits`). 읽기만 합니다.
2. 임포트합니다. 둘 중 하나를 씁니다.
   - 웹 에디터의 프로젝트 임포트에 `hancheung-jam.zip`을 올립니다.
   - 또는 MCP `verse8_upload_project`로 `/tmp/hancheung-jam` 폴더를 올립니다. 먼저 미리보기에서 파일 목록이 위와 같은지 봅니다.
3. 프로젝트 이름은 잼 전용임을 알 수 있게 짓습니다. 기존 Verse8 프로젝트에 덮어쓰지 않습니다.
4. 미리보기를 켭니다(웹 에디터의 「Run Preview」 또는 `verse8_preview`). 채팅 입력과 「Launch」는 쓰지 않습니다.
5. 미리보기에서 아래를 확인합니다.
   - [ ] 3초 안에 그림이 뜨고 12° 3층으로 시작해 첫 터치를 기다린다
   - [ ] 드래그 균형, 톡으로 빵 꽂기, 키보드(←/→, A/D, Space/Enter)
   - [ ] 첫 터치 뒤 배경음과 발소리가 난다
   - [ ] 결과 카드 1탭 재시작
   - [ ] 새로고침 뒤 최고 층수가 남는다(localStorage)
   - [ ] 폰 세로 화면에서 위·아래가 잘리지 않는다
   - [ ] 콘솔 오류 0
6. 여기서 멈추고 냥펭에게 보고합니다. 배포·공개·태그는 하지 않습니다.

### 미확인 항목

- 웹 에디터 ZIP 임포트가 요구하는 폴더 구조와 필수 파일. 공식 문서에 설명이 없습니다. 위 구성은 MCP 안내에 적힌 빌드 명령에 맞춘 것입니다.
- 잔액 $0.00에서 임포트가 실제로 거절되는지
- Verse8 미리보기 창(iframe) 안에서 localStorage와 소리 자동재생이 평소처럼 동작하는지
- 비공개(Private) 배포가 잼 출품으로 잡히지 않는지. 잼 페이지는 「태그를 붙여 출시하면 출품」이라고만 적고 있습니다. 태그 없는 비공개 배포에 대한 설명은 없습니다.

## 2. 캡처와 설명문 대조

### 설명문: 일치

| 문구 | 실제 빌드 |
| --- | --- |
| 제목 「한 층만 더」 | `<title>`과 시작 화면 제목이 같음 |
| 한 줄 소개 「화면 어디서나 좌우로 끌어 균형을 잡고, 톡 쳐서 빵을 꽂아요.」 | 캔버스 `aria-label`과 같은 문장 |
| 드래그 데드존 ±5 px, 56 px에서 최대 | `INPUT.deadPx: 5`, `fullPx: 56` |
| 짧게 톡: 200 ms·16 px 미만(12/20에 12 → 16) | `INPUT.tapMs: 200`, `tapPx: 16` |
| 키보드 ←/→ 또는 A/D, Space 또는 Enter | `keydown` 처리와 같음 |

### 대표 캡처: 교체함

`shots/`의 4장은 12/18 17:47 UTC에 찍었습니다. 그 뒤 12/18 23:21~12/19 01:43 UTC에 빵·고양이·배경·손님·결과 카드가 모두 그림으로 바뀌었습니다. 그래서 캡처가 지금 게임과 달랐습니다. 위 ZIP을 푼 빌드에서 같은 크기(720×1280, 폰 세로 9:16)로 다시 찍어 같은 파일명으로 바꿨습니다.

| 파일 | 장면 | 비고 |
| --- | --- | --- |
| `phone916-tutorial.png` | 20° 시작, 드래그 안내 화살표와 제목 | 교체 |
| `phone916-lure.png` | 첫 손님 말풍선, 표적 3칸, 톡 안내 손가락 | 교체. 12/20에 표적 3칸과 손가락을 빼서 지금 화면과 다름. 다시 찍어야 함 |
| `phone916-play.png` | 7층, PERFECT ×1.3 | 교체. 전에는 6층이었음 |
| `phone916-card.png` | 배달 성공 카드, 10층 2198점 | 교체 |
| `phone916-card-collapse.png` | 무너짐 카드, 3층 | 새로 추가한 후보 |
| `phone916-stats.png` | `?stats=1` 카운터 예시 | 그대로. 옛 그림이고 대표 캡처가 아님 |

- 모두 4 MB 이하라 Verse8 커버로 쓸 수 있습니다. 가장 큰 파일이 0.85 MB입니다.
- 커버로 어느 장을 쓸지는 냥펭이 정합니다.
- 미리보기 영상(mp4)은 준비하지 않았습니다. 필수 항목이 아닙니다.

## 3. 12/22 판정 뒤 루트 교체 절차

**판정 전에는 실행하지 않습니다.** 조건은 결과 카드 30장 이상, 재시작 / 결과 카드 70% 이상입니다. 12/19에 임시 복사본에서 아래 순서를 그대로 해 보고 모든 검사가 통과하는 것을 확인했습니다. 저장소에는 반영하지 않았습니다.

### 판정

1. 측정한 폰에서 `…/prototype/bread-tower/?stats=1`을 열어 판 시작·결과 카드·재시작·비율을 읽습니다.
2. 결과 카드가 30장 미만이면 판정하지 않고 더 플레이합니다.
3. 70% 이상이면 통과입니다. 미만이면 루트를 그대로 두고 피클·냥펭이 다음을 정합니다.
4. 숫자 4개와 측정 주소, 판정 시각을 bread-tower README에 적습니다.

### 교체 (통과하고 냥펭이 승인한 뒤)

옛 게임을 둘 폴더 이름은 `classic/`으로 적었습니다. 이름은 냥펭이 바꿀 수 있습니다.

1. 옛 게임을 옮깁니다.
   ```bash
   mkdir classic && git mv index.html classic/index.html
   ```
2. 「한 층만 더」 실행 파일을 루트로 복사합니다. `assets/ui/`에는 옛 게임 PNG 6장이 있지만 파일명이 겹치지 않습니다.
   ```bash
   P=prototype/bread-tower && cp $P/index.html $P/tower.js $P/stats.js $P/sounds.js . && cp $P/assets/bread-*.png assets/ && cp -r $P/assets/cat $P/assets/scene $P/assets/customers assets/ && cp $P/assets/ui/*.webp assets/ui/
   ```
3. 옛 게임을 읽는 검사 6개의 경로를 고칩니다.
   - `tools/check-orders.mjs`, `check-rush.mjs`, `check-wrap.mjs`: `'../index.html'` → `'../classic/index.html'`
   - `tools/check-audio.mjs`: `'index.html'` 두 곳 → `'classic/index.html'`
   - `prototype/bread-tower/check.mjs`, `make-sounds.mjs`: `'../../index.html'` → `'../../classic/index.html'`
4. 검사를 돌립니다. 리허설에서는 모두 통과했습니다.
   ```bash
   node tools/check-audio.mjs && node tools/check-orders.mjs && node tools/check-rush.mjs && node tools/check-wrap.mjs && (cd prototype/bread-tower && node check.mjs)
   ```
5. 루트 `index.html`을 브라우저로 열어 한 판을 끝까지 합니다. 리허설에서는 요청 37개 성공, 오류 0, 10층 배달이었습니다. `classic/index.html`도 열어 오류가 없는지 봅니다.
6. 문서를 고칩니다.
   - 루트 `README.md`: 첫머리와 ZIP 안내가 옛 게임 기준입니다. 「한 층만 더」 기준으로 바꾸고 옛 게임은 `classic/`으로 안내합니다.
   - `SFX.md`, `VARCO.md`: 「루트 `index.html`」이라고 적은 곳을 `classic/index.html`로 바꿉니다.
   - bread-tower README: Pages 주소 설명을 바꿉니다.
7. 커밋하고 `main`에 올린 뒤 `gh-pages`를 같은 커밋으로 맞춥니다.

### 교체할 때 같이 바뀌는 것

- **Pages 주소** · `https://studioashbell.com/cheese-cat-christmas/`가 「한 층만 더」가 됩니다. 옛 게임은 `…/classic/`으로 옮겨집니다. 홈페이지의 치즈냥 페이지와 같은 주소이므로 냥펭 확인이 필요합니다.
- **기록** · 같은 도메인이라 localStorage가 그대로 이어집니다. 최고 층수와 재시작 카운터가 남습니다. 옛 게임 저장 키(`cheeseCat.bakery.v1`)와 이름이 겹치지 않습니다.
- **복사본 두 벌** · 루트와 `prototype/bread-tower/`에 같은 파일이 생깁니다. 고칠 때는 `prototype/bread-tower/`에서 고치고 2번을 다시 실행합니다.
- **잼 브랜치** · `christmas-jam-only/build.py`가 루트 `index.html`을 읽어 VARCO 출품본을 만듭니다. 교체 뒤 그 브랜치에 `main`을 합치면 `classic/index.html`을 읽도록 경로를 고쳐야 합니다. 고치기 전에는 잼 브랜치에 합치지 않습니다.
- **배경음** · 파일은 손대지 않습니다. `sounds.js`는 `classic/index.html`에서 다시 만들어도 같은 바이트였습니다.

### 되돌리기

교체 커밋 하나를 `git revert`하면 됩니다. `gh-pages`도 되돌린 커밋으로 맞춥니다.

## 4. 남은 결정 (냥펭)

[VARCO.md의 남은 일 체크리스트](VARCO.md#남은-일-체크리스트-2026-12-19-작성)와 같이 봅니다.

- [ ] 출품 게임 A·B·C. 이 문서의 ZIP은 A(「한 층만 더」 그대로, VARCO 없음) 기준입니다. B·C를 고르면 ZIP은 잼 브랜치에서 따로 만듭니다.
- [ ] 임포트 방식: 웹 에디터 ZIP 또는 MCP 폴더 업로드
- [ ] 커버로 쓸 캡처
- [ ] 12/22 판정 통과 뒤 루트 교체 여부와 옛 게임 폴더 이름
- [ ] 미리보기 확인 뒤 배포·공개·태그 `2026 x mas` 최종 승인
