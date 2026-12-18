# 치즈냥의 크리스마스 선물 대소동 · 소리 제작표

[게임 ZIP](https://github.com/kkssn55/cheese-cat-christmas/archive/refs/heads/main.zip)을 풀면 `index.html`에서 게임을, `SFX.html`에서 효과음을 확인할 수 있습니다. **게임 소리 듣기**는 게임과 같은 구간과 음높이, 기본 음량으로 재생합니다. 효과음과 환경음 중 S50만 반복합니다.

ElevenLabs 녹음 50종 중 **12개는 유지하고 30개는 조정했으며 8개는 새 녹음으로 교체했습니다.** 교체 대기는 없습니다. 각 장면은 해당 S번호의 녹음만 사용합니다. 같은 S01 파일 두 개 중 하나만 넣었습니다.

## 기존 게임 · ElevenLabs 제작 확정안

- **유지 12개**  [S02](#s02) · [S04](#s04) · [S05](#s05) · [S07](#s07) · [S10](#s10) · [S16](#s16) · [S19](#s19) · [S20](#s20) · [S22](#s22) · [S26](#s26) · [S27](#s27) · [S41](#s41)
- **게임 안에서 조정 30개**  [S01](#s01) · [S03](#s03) · [S06](#s06) · [S08](#s08) · [S09](#s09) · [S13](#s13) · [S14](#s14) · [S15](#s15) · [S17](#s17) · [S23](#s23) · [S24](#s24) · [S25](#s25) · [S28](#s28) · [S29](#s29) · [S31](#s31) · [S32](#s32) · [S34](#s34) · [S36](#s36) · [S37](#s37) · [S38](#s38) · [S39](#s39) · [S40](#s40) · [S42](#s42) · [S43](#s43) · [S44](#s44) · [S45](#s45) · [S46](#s46) · [S47](#s47) · [S48](#s48) · [S49](#s49)
- **교체 완료 8개**  [S11](#s11) · [S12](#s12) · [S18](#s18) · [S21](#s21) · [S30](#s30) · [S33](#s33) · [S35](#s35) · [S50](#s50)

번호를 누르면 장면별 파일명과 요청 길이, 반복 설정, 영어 프롬프트를 볼 수 있습니다. [VARCO Sound 후보 20개와 출품 준비표](VARCO.md)는 별도로 관리합니다.

## 배경음악과 마을 바람

| 파일 | 들리는 곳 | 원본 | 게임 반복 길이 |
| --- | --- | ---: | ---: |
| `BGM_main_christmas_bakery.wav` | 마을·빵집·재료·굽기·도감·실패 | 60초 | 60초 |
| `BGM_festival_christmas_bakery.wav` | 성공 빵·장식 완성·배달과 축제·기념 소인 | 45초 | 약 41.739초 |
| `S50_village_winter.wav` | 마을 야외와 음량 미리듣기 | 20초 | 20초 |

첫 입력 뒤에만 소리를 엽니다. 같은 곡을 쓰는 화면 사이에서는 계속 재생하고, 곡이 바뀌면 약 0.41초 동안 교차해 이어 듣습니다. 메인은 112 BPM 28마디의 첫 박자와 끝을 잇고 축제곡은 115 BPM 20마디 뒤에 남는 마지막 종의 잔향을 첫 마디에 겹쳤습니다. 두 곡 모두 가장자리 양쪽에 같은 오디오를 덧대고 디코딩한 뒤 90ms를 겹쳐 MP3 여백을 피합니다.

오른쪽 위 스피커는 전체 소리를 끕니다. **일시정지 → 소리 조절**에서 배경음악, 효과음, 마을 바람을 따로 바꾸고 ‘종 울리기’로 S31과 비교할 수 있습니다. 음악은 걸음·오븐·빵 완성 등 동작에 맞춰 잠시 작아집니다. 조절값은 진행 기록과 따로 저장합니다.

### 소인 캐럴과 눈길 종 퍼레이드

소인 악기와 퍼레이드 종은 Web Audio로 연주하며 **배경음악** 설정을 따릅니다. 작곡·합주·퍼레이드 동안에는 마을 곡, 축제곡과 S50이 쉽니다. 캐럴에 쓴 악기가 반주를 맡고 손님과 치즈냥은 한 마디씩 번갈아 종을 칩니다. 화음의 맨 위 음이 종의 높이가 됩니다. 예비 박자, 시범과 답에는 S01~S50 녹음을 겹쳐 재생하지 않습니다.

음악을 0%로 내리거나 전체 소리를 끄면 차례와 박자를 눈으로 보며 연주할 수 있습니다. 퍼레이드에서 소리를 다시 켜도 현재 마디에서 이어집니다. 마을에 돌아오면 배경곡과 바람이 돌아옵니다. 빵집 앞 자동 연주가 켜져 있으면 쇼윈도 가까이에서는 걸어 둔 캐럴을 듣게 됩니다.

## S01~S50 재생 시점과 어울림

| 번호 | 실제 행동 | 판정 | 현재 사용 | 판단과 조치 |
| --- | --- | --- | --- | --- |
| [S01](#s01) | 마을 입장·새 출발 | 수정함 | S01 | 10.4kHz 근처에 몰린 썰매 방울이 고양이보다 먼저 튀었다. 첫 여백을 덜고 0.83배속과 −4dB로 작게 맞췄다. |
| [S02](#s02) | 가방·기본 선택·소리 켜기·불 조절 | 어울림 | S02 | 나무를 누르는 짧은 한 번의 톡 소리다. 전용 소리가 있는 버튼에는 덧붙이지 않는다. |
| [S03](#s03) | 메뉴 닫기·취소·안내 해제 | 수정함 | S03 | 딱딱한 걸쇠가 ‘선택’보다 날카로웠다. 시작 23ms를 덜고 음높이와 크기를 낮췄다. |
| [S04](#s04) | 일시정지 열기 | 어울림 | S04 | 짧고 맑은 높은 음이 걸음을 멈추는 신호로 뚜렷하다. |
| [S05](#s05) | 계속하기·썰매 재개 | 어울림 | S05 | 낮은 나무 건반이 S04와 구별된다. 걷기로 돌아갈 때도 잔향이 짧다. |
| [S06](#s06) | 지도 펼치기 | 수정함 | S06 | 종이 끝에서 잠금쇠 같은 두 번째 타격이 났다. 가운데 종이 펴지는 부분만 남겼다. |
| [S07](#s07) | 빵 도감·도안첩 열기 | 어울림 | S07 | 두툼한 종이의 마찰과 표지가 내려앉는 소리가 작은 책에 어울린다. |
| [S08](#s08) | 도감 탭·상세·페이지·엽서 넘기기 | 수정함 | S08 | 종이 소리가 약 0.11초 뒤에 선명해졌다. 앞을 줄이고 빠른 넘김에도 가볍게 들리도록 낮췄다. |
| [S09](#s09) | 이 빵 만들기·길 안내·썰매 출발과 갈림길 | 수정함 | S09 | 156Hz 저음이 작은 스피커에서 약했다. 짧은 길잡이 핀 소리로 높였다. |
| [S10](#s10) | 가방 가득 참·첫 빈손 배달·아직 없는 버터 | 어울림 | S10 | 작은 나무 상자를 가볍게 두드리는 소리다. 거절해도 경보처럼 크지 않다. |
| [S11](#s11) | 새 눈을 밟는 첫 발 | 교체 완료 | S11 | 새 눈이 눌리는 부드러운 사각임이다. 2.7~3.1kHz 부근의 가는 삑 소리를 누르고 한 번 닿는 부분만 약 0.17초로 줄였다. |
| [S12](#s12) | 다져진 눈을 밟는 다음 발 | 교체 완료 | S12 | 조금 단단한 눈이 부서져 첫 발과 구별된다. 앞 79ms를 덜고 약 0.16초 안에 잦아들게 해 다음 걸음과 겹치지 않는다. |
| [S13](#s13) | 가루눈을 밟는 세 번째 발 | 수정함 | S13 | 처음 힘이 실릴 때까지 45ms가 걸리고 끝이 다음 발에 닿았다. 0.22초 안에 사라지게 잘랐다. |
| [S14](#s14) | 돌길의 첫 발 | 수정함 | S14 | 발이 땅에 닿고 약 40ms 뒤에 났다. 첫 여백을 덜고 딱 한 걸음만 살렸다. |
| [S15](#s15) | 눈 얹힌 돌길의 다음 발 | 수정함 | S15 | 낮은 울림이 다음 접지까지 이어졌다. 0.15초 이내의 가벼운 발바닥 소리로 맞췄다. |
| [S16](#s16) | 치즈냥 첫 쓰다듬기·친구 인사·썰매 도착 | 어울림 | S16 | 한 번 올라가는 또렷한 고양이 인사다. 같은 인사가 끝나기 전에 연타해도 한 번만 낸다. |
| [S17](#s17) | 다음 쓰다듬기·눈냥이의 답인사 | 수정함 | S17 | 본 울음 전 마찰음이 있고 첫 음이 약 0.15초 늦었다. 앞을 덜고 S16에 맞게 톤을 낮췄다. |
| [S18](#s18) | 우유 한 병 획득 | 교체 완료 | S18 | 병에 찰랑 닿는 뒷부분만 약 0.11초 쓴다. 긴 꿀꺽 소리를 덜어 우유를 하나 담는 순간과 맞는다. |
| [S19](#s19) | 치즈 한 조각 획득 | 어울림 | S19 | 짧고 통통한 착지가 부드러운 치즈 한 조각과 어울린다. |
| [S20](#s20) | 딸기 한 알 획득 | 어울림 | S20 | 작은 열매가 꼭지에서 빠지는 둥근 한 음으로 들린다. |
| [S21](#s21) | 꿀 한 방울 획득 | 교체 완료 | S21 | 한 방울이 떨어지는 둥근 톡 소리다. 첫 여백을 자르고 0.85배속으로 늘려 우유보다 낮고 끈기 있게 들린다. |
| [S22](#s22) | 사과 한 알 획득 | 어울림 | S22 | 짧은 꼭지와 잎의 소리가 한 번만 들려 딸기와 구분된다. |
| [S23](#s23) | 별빛 버터 획득·썰매 금빛 방울 | 수정함 | S23 | 0초와 0.20초의 큰 타격이 반짝임을 가렸다. 뒤쪽의 맑은 울림만 살렸다. |
| [S24](#s24) | 버터 소진과 배송 조건을 모두 채운 뒤 재등장 | 수정함 | S24 | 먼 곳의 별인데 획득보다 컸다. 두 유리음의 잔향을 줄이고 −4.7dB로 낮췄다. |
| [S25](#s25) | 오븐 열기·다시 굽기 | 수정함 | S25 | 두 번째 철제 소리가 재료 담기와 겹쳤다. 속도를 높이고 크기와 꼬리를 줄였다. |
| [S26](#s26) | 일반 재료 담기·공방 무늬 찍기 | 어울림 | S26 | 한 번씩 둥글게 내려앉아 반죽을 여러 번 담아도 부담이 적다. |
| [S27](#s27) | 반죽에서 재료·버터 빼기·무늬 되돌리기 | 어울림 | S27 | 반죽에서 빠져나오는 짧은 팝이 넣기와 구별된다. |
| [S28](#s28) | 별빛 버터 넣기·썰매 방울 | 수정함 | S28 | 0.50초 뒤 더 큰 두 번째 타격이 났다. 첫 번째 소리만 남겨 한 번 누르면 한 번만 난다. |
| [S29](#s29) | 굽기 시작과 동시에 문 닫기 | 수정함 | S29 | 앞 여백과 남은 꼬리를 덜고 문소리가 S30 전에 끝나게 했다. |
| [S30](#s30) | 문 닫은 0.35초 뒤부터 약 1.8초간 굽기 | 교체 완료 | S30 | 새 녹음에서도 중간에 문이 다시 닫히는 듯한 충격이 있었다. 그 앞의 잔불 구간만 부드럽게 겹쳐 1.8초로 만들었다. 피아노에 묻히던 첫 0.42초만 살리고 결과음 전에 잦아들게 했다. |
| [S31](#s31) | 일반 B01~B44·버터 없는 히든 재료 조합 | 수정함 | S31 | 밝은 종이 날카롭고 작게 찍히는 도장까지 울렸다. 낮은 음의 종 한 번으로 줄였다. |
| [S32](#s32) | 보통 조합에 버터를 더한 황금 빵 | 수정함 | S32 | 기본 종보다 몸통이 커서 등록음을 덮었다. 울림을 부드럽게 감쇠했다. |
| [S33](#s33) | 같은 재료 세 개에 버터를 더해 구제 | 교체 완료 | S33 | 버터 덕분에 반죽이 퐁 살아나는 소리다. 바닥을 치는 저음의 높이를 올리고 짧은 바람과 이어 약 0.32초로 다듬었다. |
| [S34](#s34) | H01 치즈냥 버터쿠키 | 수정함 | S34 | 쿠키 도장을 찍는 동작이 두 번 반복됐다. 앞의 한 번만 남겼다. |
| [S35](#s35) | H02 첫눈 딸기 치즈케이크 | 교체 완료 | S35 | 맑은 세 음이 차례로 내려와 첫눈이 내려앉는 느낌을 준다. 뒷울림을 줄여 약 0.77초 안에 도감 소리에 자리를 내준다. |
| [S36](#s36) | H03 별빛 트리 빵 | 수정함 | S36 | 지속음이 너무 커서 전구보다 안내 방송처럼 들렸다. −5.2dB로 줄이고 사라지는 시간을 앞당겼다. |
| [S37](#s37) | H04 산타 모자 케이크 | 수정함 | S37 | 낮은 첫 충격이 썰매 방울을 가렸다. 방울을 중심으로 앞을 살짝 페이드했다. |
| [S38](#s38) | H05 사과꿀 부쉬 드 노엘 | 수정함 | S38 | 구르는 나무 소리 앞에 묵직한 울림이 길었다. 나무판에 닿는 가운데 부분을 짧게 살렸다. |
| [S39](#s39) | H06 성탄절 과일 리스 | 수정함 | S39 | 마른 잎이 날카롭게 부딪혔다. 속도와 음량을 낮춰 짧은 잎사귀 소리로 맞췄다. |
| [S40](#s40) | F01 우유 세 개, 버터 없음 | 수정함 | S40 | 거품이 넘치는 효과가 성공 종만큼 컸다. 조금 낮추고 도장 전에 마무리했다. |
| [S41](#s41) | F02 치즈 세 개, 버터 없음 | 어울림 | S41 | 딱딱한 빵이 도마 위에서 가볍게 튀는 소리라 부담 없는 꽝에 어울린다. |
| [S42](#s42) | F03 딸기 세 개, 버터 없음 | 수정함 | S42 | 튀는 타격의 고음이 강했다. 낮고 작게 터지도록 조정했다. |
| [S43](#s43) | F04 꿀 세 개, 버터 없음 | 수정함 | S43 | 높은 지글거림이 등록음까지 이어졌다. 더 낮고 짧은 눋는 소리로 줄였다. |
| [S44](#s44) | F05 사과 세 개, 버터 없음 | 수정함 | S44 | 사과가 내려앉기 전 약 0.13초가 희미했다. 앞을 덜고 마지막 물방울만 살렸다. |
| [S45](#s45) | 도감 첫 등록 1~54번째 | 수정함 | S45 | 도장이 빵 자체보다 앞에 들렸다. 소리를 낮추고 결과별로 늦춰 화면을 떠나면 취소한다. |
| [S46](#s46) | 트리 집 1~4회와 6회 이후 배달·답장 도착 | 수정함 | S46 | 포장 꾸러미의 저음이 무거웠다. 더 가볍게 한 번만 건넨다. 감사 편지 뒤에 반복하지 않는다. |
| [S47](#s47) | 트리 집 1~4번째 점등·작은 보상 | 수정함 | S47 | 스위치가 너무 날카롭고 감사 편지에서 먼저 울렸다. 전구가 있는 화면에서 0.80초 뒤에만 울린다. |
| [S48](#s48) | 다섯 번째 배달 축제 | 수정함 | S48 | 연속 방울이 음악보다 튀었다. 축제 카드가 열릴 때 낮은 음량으로 한 번만 울린다. |
| [S49](#s49) | 55번째 등록·모든 보물 또는 아홉 소인 완성 | 수정함 | S49 | 도장과 종이 길게 겹쳤다. 마지막 칸에는 S45 대신 짧아진 이 소리만 붙인다. |
| [S50](#s50) | 마을 야외 걷기·정지·소리 조절 미리듣기 | 교체 완료 | S50 | 새나 발걸음이 섞이지 않은 조용한 겨울 바람이다. 저역의 울림을 덜고 음량을 낮췄다. 녹음 전체 20초를 쓰며 경계의 90ms를 교차한다. |

## 새 녹음 8개 비교

[눈길 A](#s11) · [눈길 B](#s12) · [우유](#s18) · [꿀](#s21) · [오븐 불](#s30) · [꽝 구제](#s33) · [첫눈 치즈케이크](#s35) · [마을 공기](#s50)

`SFX.html`의 **교체 완료 8종**에서 **조정 전 듣기**와 **게임 소리 듣기**를 비교하세요. 이 여덟 항목의 조정 전 소리는 새 WAV의 길이와 음색을 살리고 비교용 음량만 맞춘 MP3입니다. 편집 전 사본은 제작표에만 넣었습니다. 게임에는 각 소리의 최종본만 들어 있습니다.

‘만든 소리 들어보기’는 기기에서 고른 후보 파일만 재생합니다. ‘내 작업 기록’과 CSV는 개인 확인용입니다. 체크하거나 파일을 골라도 게임의 소리는 바뀌지 않습니다.

## 추가 소리 생성과 저장

- **한 번에 한 항목씩** 영문 블록을 붙여 넣고 제목 옆의 길이를 지정합니다. 반복 설정은 **S01~S49 끔**, **S50만 켬**입니다.
- 배경 음악과 대사는 넣지 않습니다. 발소리는 한 파일에 꼭 한 걸음만, 치즈냥 울음소리는 한 번만 담습니다. 짧은 소리는 0.5초로 만든 뒤 앞의 무음과 긴 잔향을 정리합니다.
- 가능하면 WAV로 저장합니다. MP3로 받았다면 확장자는 그대로 두고 이름만 맞춥니다. 예를 들어 `S16_cat_chirp_a.wav` 또는 `S16_cat_chirp_a.mp3`로 저장합니다.
- `SFX.html`의 **만든 소리 들어보기 → 사본 저장**을 쓰면 원본 형식을 유지하면서 지정된 이름으로 저장합니다.
- 선택한 파일만 한 폴더에 모으면 총 50개입니다. 대체 후보는 다른 폴더에 보관합니다. 게임에 넣을 때는 앞의 S번호로 연결합니다.

## 장면별 목록

| 번호 | 장면 | 개수 | 필요한 소리 |
| --- | --- | ---: | --- |
| [S01–S10](#s01) | 시작과 메뉴 | 10 | 마을 입장, 버튼, 일시정지, 지도, 도감, 레시피 안내 |
| [S11–S17](#s11) | 치즈냥과 발걸음 | 7 | 눈길 3개, 돌길 2개, 고양이 인사 2개 |
| [S18–S24](#s18) | 재료 수집 | 7 | 일반 재료 5개, 별빛 버터 획득과 재등장 |
| [S25–S30](#s25) | 반죽과 오븐 | 6 | 문 열기, 재료 넣기와 빼기, 버터 넣기, 문 닫기, 굽기 |
| [S31–S33](#s31) | 빵 완성 | 3 | 일반 빵, 황금 빵, 꽝 구제 |
| [S34–S39](#s34) | 히든 레시피 | 6 | 버터쿠키, 치즈케이크, 트리 빵, 산타 모자 케이크, 부쉬 드 노엘, 과일 리스 |
| [S40–S44](#s40) | 꽝 레시피 | 5 | 넘친 우유, 돌덩이 치즈, 터진 딸기, 탄 꿀, 축축한 사과 |
| [S45–S49](#s45) | 발견과 배달 | 5 | 도감 등록, 빵 전달, 트리 점등, 축제, 제빵 명장 |
| [S50](#s50) | 마을 환경음 | 1 | 눈 내리는 숲과 겨울 마을의 공기 |

## 게임에서 재생되는 조건

- **발걸음과 인사**는 한 걸음, 한 번의 인사에 각각 한 번만 냅니다. 눈길은 S11 → S12 → S13, 포장길은 S14 → S15 순서로 각기 다른 녹음을 씁니다. 처음 이동할 때 늦지 않도록 첫 입력 뒤 다섯 걸음 소리를 미리 준비합니다. 이동을 멈추면 이미 디딘 한 발만 짧게 마무리하며 새 발소리는 내지 않습니다. 소리 끄기는 무음, 다시 켤 때는 S02를 씁니다. 동작 전용 효과가 있으면 일반 버튼음은 생략합니다.
- **별빛 버터**는 획득 후 배달 두 번(소풍 완료 후 한 번)과 버터 사용을 모두 마쳐 다시 나타날 때 S24를 한 번 재생합니다. 처음 마을에 들어올 때는 생략합니다.
- **오븐의 굽기 시간은 2.2초**입니다. 시작할 때 S29, 0.35초 뒤 S30을 시작해 2.15초쯤 마칩니다. 문을 닫을 때 같은 오디오 시계에 2.2초 뒤 울릴 결과음 S31~S44 중 하나만 예약합니다. 불 조절 보상은 빵 종류에 영향을 주지 않습니다. 창을 숨기거나 소리를 끄면 예약도 취소합니다.
- **여러 칸을 함께 구워도** 오븐 문과 불, 결과 소리는 각각 한 번씩 납니다. 히든, 황금, 일반, 꽝 순으로 대표 결과를 고르고, 같은 등급이면 번호가 빠른 칸을 고릅니다. 다른 빵을 눌러 살펴볼 때는 결과음을 다시 내지 않습니다. 새로 발견한 빵이 여러 개여도 도감 소리는 한 번만 냅니다.
- **선물세트 포장 공방**은 새 녹음 없이 기존 소리를 씁니다. 상자와 리본은 S02, 포장지와 카드는 S08, 포장하기는 S26, 포장 풀기는 S27입니다. 포장한 상자를 배달하면 손님 인사 전에 S46을 한 번만 내고, 결과 카드에서는 다시 내지 않습니다. 다섯 번째 배달은 지금처럼 S48만 씁니다.
- **일반 빵 44종**은 S31을 공유합니다. 버터를 넣으면 일반 조합은 S32, 같은 재료 세 개를 구제하면 S33, 비밀 조합은 S34~S39를 씁니다. 버터 없이 비밀 조합을 넣어 일반 빵이 되면 S31을 씁니다. 꽝은 S40~S44 중 하나입니다.
- **도감에 처음 기록**되면 결과음이 잦아들 때 S45를 작게 넣습니다. 55번째 칸은 S49로 대체합니다. **배달 1~4회**는 S46 뒤에 배달 결과 카드의 새 전구와 함께 S47, **5회**는 S48만, **6회 이후**는 S46만 재생합니다.
- **환경음**은 소리를 허용한 뒤 마을 야외와 음량 미리듣기에서만 작게 재생합니다. 일시정지나 창 이탈, 음소거 때 멈춥니다. 다시 마을을 걸으면 멈췄던 구간부터 이어집니다.

## 시작과 메뉴

<a name="s01"></a>

### S01 · 마을 입장 · 1.4초 · Loop 끄기

`S01_village_start.wav` · 마을로 가기 또는 처음부터 다시 시작

```text
A cozy Christmas bakery game begins. One tiny brass shop bell swings, followed by three warm rising celesta notes. Gentle and welcoming, quick attack, clean short tail. No voices or backing music.
```

<a name="s02"></a>

### S02 · 버튼 선택 · 0.5초 · Loop 끄기

`S02_ui_confirm.wav` · 일반 버튼을 누르거나 효과음을 켤 때

```text
One small maple button pressed down with a soft felt-lined wooden click. Light, rounded and satisfying, instantly quiet. Dry close-up game UI sound, no beeps, music or voices.
```

<a name="s03"></a>

### S03 · 닫기와 뒤로 가기 · 0.5초 · Loop 끄기

`S03_ui_back.wav` · 메뉴 닫기, 취소, 안내 해제

```text
A single small wooden latch releases with a low, soft hollow tuck, a touch of felt brushing wood. Subtle falling tone, very short dry tail. No music or voices.
```

<a name="s04"></a>

### S04 · 일시정지 · 0.7초 · Loop 끄기

`S04_pause.wav` · 일시정지 창을 열 때

```text
Two small descending notes on a felt-muted wooden toy xylophone, settling gently to a stop. Warm, hushed pause cue for a cozy game, close and dry. No ticking, speech or backing music.
```

<a name="s05"></a>

### S05 · 계속하기 · 0.7초 · Loop 끄기

`S05_resume.wav` · 일시정지에서 마을로 돌아갈 때

```text
Two small rising notes on a felt-muted wooden toy xylophone, lightly bouncing back into motion. Warm, sprightly resume cue for a cozy game, close and dry. No ticking, speech or backing music.
```

<a name="s06"></a>

### S06 · 지도 펼치기 · 0.7초 · Loop 끄기

`S06_map_open.wav` · 마을 지도 열기

```text
One folded paper map flicks open in a quick airy fan, ending with a soft paper flap. Warm thick paper, crisp close recording, no tearing, room noise, music or voices.
```

<a name="s07"></a>

### S07 · 빵 도감 열기 · 0.8초 · Loop 끄기

`S07_book_open.wav` · 빵 도감을 처음 펼칠 때

```text
A tiny clothbound recipe book opens with a soft cover thump and a brief flutter of thick paper. Tactile, intimate and warm. One clean gesture, no speech or music.
```

<a name="s08"></a>

### S08 · 도감 넘기기 · 0.5초 · Loop 끄기

`S08_page_turn.wav` · 도감 탭 전환과 레시피 상세 보기

```text
One thick recipe page turns with a silky paper swish and a delicate fingertip tap at the end. Quick and soft, close dry recording. No repeated pages, music or voices.
```

<a name="s09"></a>

### S09 · 레시피 안내 시작 · 0.7초 · Loop 끄기

`S09_track_recipe.wav` · 이 빵 만들기를 눌러 길 안내를 시작할 때

```text
A little wooden map pin clicks into cork and a single bright pizzicato string plucks upward. A confident, gentle navigation cue for a cozy bakery game. No speech or backing music.
```

<a name="s10"></a>

### S10 · 지금은 할 수 없는 행동 · 0.5초 · Loop 끄기

`S10_blocked.wav` · 가방이 가득 찼거나 빵 없이 배달을 시도할 때

```text
Two very soft, low hollow knocks on a small wooden box, the second a little lower. A playful, forgiving game hint with no harsh buzzer, alarm, voice or music.
```


## 치즈냥과 발걸음

<a name="s11"></a>

### S11 · 눈길 발소리 A · 0.5초 · Loop 끄기

`S11_snow_step_a.wav` · 보송한 새 눈을 사뿐히 밟는 한 걸음

```text
A single very small kitten paw gently compresses fresh soft powder snow. One quiet, short, downy granular puff, with a feathery crumble under the pad. Close and dry, low soft texture, immediate contact, silent within 0.18 seconds. No squeak, metallic click, shoe, claws, second step, animal voice, wind or music.
```

<a name="s12"></a>

### S12 · 눈길 발소리 B · 0.5초 · Loop 끄기

`S12_snow_step_b.wav` · 조금 다져진 눈을 밟는 한 걸음

```text
One tiny kitten paw lands in slightly packed snow beside a warm bakery. A single soft muted cushion of snow grains, a little denser than powder. Instant contact, brief velvety crunch, silent after 0.16 seconds. No gravel, hard snap, boot, second step, meow, bells or ambience.
```

<a name="s13"></a>

### S13 · 눈길 발소리 C · 0.5초 · Loop 끄기

`S13_snow_step_c.wav` · 눈가루가 살짝 흩날리는 한 걸음

```text
A single light kitten pawstep on powder snow, a hushed puff with a fine brushing tail as loose flakes scatter. Very close. No second step, boots, meow, bell, wind or music.
```

<a name="s14"></a>

### S14 · 돌길 발소리 A · 0.5초 · Loop 끄기

`S14_path_step_a.wav` · 마을 포장길에서 가볍게 딛는 한 걸음

```text
One soft padded kitten paw taps a smooth stone paver. Tiny rounded tup, light and low, very short dry decay. No claws, shoes, other steps, meow, bell, ambience or music.
```

<a name="s15"></a>

### S15 · 돌길 발소리 B · 0.5초 · Loop 끄기

`S15_path_step_b.wav` · 눈이 얇게 덮인 돌길의 한 걸음

```text
One tiny padded kitten paw lands on a stone path dusted with snow. A soft muted tap with a faint grainy brush. Close and dry. No claws, shoes, other steps, meow, bell or music.
```

<a name="s16"></a>

### S16 · 치즈냥의 인사 · 0.8초 · Loop 끄기

`S16_cat_chirp_a.wav` · 마을에서 치즈냥을 눌러 하트가 뜰 때

```text
One small kitten gives a single soft, curious “mrrp?” with a gentle upward inflection. Natural close recording, warm and friendly. No human voice, no collar bell, no music, no room noise.
```

<a name="s17"></a>

### S17 · 치즈냥의 반가운 대답 · 0.9초 · Loop 끄기

`S17_cat_chirp_b.wav` · 치즈냥을 다시 눌렀을 때 쓸 두 번째 반응

```text
A small kitten gives one happy, soft, closed-mouth greeting trill that ends in a tiny purr. Young, gentle and relaxed, natural close recording. No human voice, collar bell, music or room noise.
```


## 재료 수집

<a name="s18"></a>

### S18 · 우유 획득 · 0.5초 · Loop 끄기

`S18_pickup_milk.wav` · 우유 상자에서 우유 한 병을 얻을 때

```text
One small glass milk bottle lifted from a felt-lined wooden crate, one rounded delicate glass clink with a trace of muffled liquid inside. Light, clean and cozy, close microphone, instant attack, decay under 0.25 seconds. No gulp, gurgle, pouring, body sounds, mouth, voice, other bottles or music.
```

<a name="s19"></a>

### S19 · 치즈 획득 · 0.5초 · Loop 끄기

`S19_pickup_cheese.wav` · 치즈 가게에서 한 조각을 얻을 때

```text
A little wedge of springy cheese lands on a wooden board with one soft, bouncy plop and a tiny wax paper crinkle. Warm, tactile game pickup, close and dry. No voices or music.
```

<a name="s20"></a>

### S20 · 딸기 획득 · 0.5초 · Loop 끄기

`S20_pickup_strawberry.wav` · 딸기밭에서 한 알을 딸 때

```text
One ripe strawberry plucked from its stem, a tiny crisp green snap and a bright, soft bubble pop in one quick gesture. Delicate dry game pickup. No chewing, speech or music.
```

<a name="s21"></a>

### S21 · 꿀 획득 · 0.6초 · Loop 끄기

`S21_pickup_honey.wav` · 꿀단지에서 꿀을 얻을 때

```text
A single plump drop of golden honey falls into soft honey in a tiny ceramic jar. One low, smooth, viscous bloop gently bending down, short warm tail. Immediate, quiet, close and dry. No repeated drips, hand clap, slap, glass tap, running water, bees, voices or music.
```

<a name="s22"></a>

### S22 · 사과 획득 · 0.6초 · Loop 끄기

`S22_pickup_apple.wav` · 사과나무에서 한 알을 딸 때

```text
A single apple stem snaps, then the firm fruit lands softly in a small wicker basket with a hollow tok. One quick satisfying pickup gesture, close and dry. No bite, voices or music.
```

<a name="s23"></a>

### S23 · 별빛 버터 획득 · 1.2초 · Loop 끄기

`S23_pickup_star_butter.wav` · 금빛 별을 따라 희귀 재료를 얻을 때

```text
A tiny pat of butter lands softly, then three clear ascending crystal droplets sparkle like a star. Rare magical pickup in a cozy Christmas bakery game. Soft treble, neat ending, no voices or backing music.
```

<a name="s24"></a>

### S24 · 별빛 버터 재등장 · 1.0초 · Loop 끄기

`S24_star_butter_return.wav` · 사용과 배달 조건을 모두 채워 버터가 다시 나타날 때

```text
Two distant, airy glass chimes answer each other with a gentle shimmer, as a new little star appears across a snowy village. Soft discovery cue, subtle and short. No wind, speech or backing music.
```


## 반죽과 오븐

<a name="s25"></a>

### S25 · 마을 오븐 열기 · 0.8초 · Loop 끄기

`S25_oven_open.wav` · 오븐에서 재료 고르기 화면을 열 때

```text
A little cast-iron bakery oven door opens. A light latch tick, a short smooth hinge movement and a soft breath of warm air. One cozy close-up gesture, no squeal, fire bed, speech or music.
```

<a name="s26"></a>

### S26 · 일반 재료 넣기 · 0.5초 · Loop 끄기

`S26_add_mix.wav` · 반죽 1~3번 칸에 재료를 하나씩 넣을 때

```text
One small ingredient drops into soft dough in a wooden mixing bowl. A round, springy plop with a quiet wooden resonance, short and satisfying on repeat. Dry, no splashes, speech or music.
```

<a name="s27"></a>

### S27 · 재료 빼기 · 0.5초 · Loop 끄기

`S27_remove_mix.wav` · 일반 재료나 별빛 버터를 반죽에서 뺄 때

```text
One tiny piece is gently lifted out of soft dough. A short, elastic suction pop that ends abruptly, light and clean. No wet slurping, extra clicks, music or voices.
```

<a name="s28"></a>

### S28 · 별빛 버터 넣기 · 0.8초 · Loop 끄기

`S28_add_butter.wav` · 별도 칸에 별빛 버터를 추가할 때

```text
A soft pat of butter sinks into dough with one pillowy plop, followed by a single bright glass twinkle. Tiny, tactile and magical. Clean quick tail, no voices or backing music.
```

<a name="s29"></a>

### S29 · 오븐 문 닫기 · 0.5초 · Loop 끄기

`S29_oven_shut.wav` · 굽기 시작과 동시에 문이 닫힐 때

```text
One small, heavy iron oven door closes with a cushioned low clunk and a tight latch click in one motion. Immediate and compact. No slam, timer, fire, music or speech.
```

<a name="s30"></a>

### S30 · 오븐 불과 빵 굽기 · 1.8초 · Loop 끄기

`S30_oven_heat.wav` · 오븐 문이 닫힌 직후부터 결과가 뜨기 직전까지

```text
Inside a tiny warm brick bread oven, a gentle breath of flame begins immediately and settles into soft, fine, uneven wood embers for the whole 1.8 seconds. Intimate, warm, rounded and quiet. Ease out in the last 0.15 seconds. No door, impact, latch, whoosh blast, fan, motor, hum, beeps, bells, voices or music.
```


## 빵 완성

<a name="s31"></a>

### S31 · 일반 빵 완성 · 1.0초 · Loop 끄기

`S31_bread_ready.wav` · B01~B44 중 일반 빵이 완성될 때

```text
One warm, rounded mechanical oven timer ding followed by a faint crisp crackle of fresh bread crust. Small, satisfying bakery game reward, short clean decay. No digital beeps, speech or music.
```

<a name="s32"></a>

### S32 · 황금 빵 완성 · 1.4초 · Loop 끄기

`S32_golden_ready.wav` · 일반 조합에 별빛 버터를 쓴 황금 빵이 나올 때

```text
One warm oven timer ding blooms into two higher sparkling celesta notes, like a golden crust catching the light. Luminous but gentle bakery reward, clean finish. No speech or backing music.
```

<a name="s33"></a>

### S33 · 꽝을 황금 빵으로 구제 · 1.1초 · Loop 끄기

`S33_butter_rescue.wav` · 같은 재료 세 개와 별빛 버터로 황금 빵이 나올 때

```text
One soft, pillowy dough bounce with a tiny upward pitch bend resolves immediately into one warm, rounded brass oven bell. The feeling is relief and a smile in a cozy kitten bakery. Quiet, close, dry, short decay. No spring boing, electronic vibrato, descending buzz, alarm, voice or backing music.
```


## 히든 레시피

<a name="s34"></a>

### S34 · H01 치즈냥 버터쿠키 · 1.5초 · Loop 끄기

`S34_hidden_cat_cookie.wav` · 고양이 모양 쿠키를 발견할 때

```text
A wooden paw-shaped cookie stamp goes pat, a delicate buttery biscuit snaps, then a tiny brass cat collar bell gives one happy double jingle. Warm secret bakery reward. No meow, speech or music.
```

<a name="s35"></a>

### S35 · H02 첫눈 딸기 치즈케이크 · 1.3초 · Loop 끄기

`S35_hidden_snow_cake.wav` · 첫눈처럼 부드러운 치즈케이크가 나올 때

```text
Three very soft, clear descending celesta notes like snowflakes landing on a strawberry cheesecake. One delicate porcelain plate tap underneath the first note, muted glassy warmth, light and airy, quick start, neat short ending. No hiss, spray, cymbal, crash, metal scrape, wind, voices or backing music.
```

<a name="s36"></a>

### S36 · H03 별빛 트리 빵 · 1.8초 · Loop 끄기

`S36_hidden_star_tree.wav` · 꼭대기 별이 반짝이는 트리 빵이 나올 때

```text
Four tiny celesta notes light up in a quick upward staircase, ending in one bright sustained crystal star chime. Cozy Christmas tree bread reveal. Gentle high end, no speech or backing music.
```

<a name="s37"></a>

### S37 · H04 산타 모자 케이크 · 1.6초 · Loop 끄기

`S37_hidden_santa_hat.wav` · 산타 모자 케이크가 나올 때

```text
A little puff of whipped cream lands with a soft poof, then a playful pair of small sleigh bells bounces twice. Cheerful Santa hat dessert reveal. Close and light, no laughter, speech or backing music.
```

<a name="s38"></a>

### S38 · H05 사과꿀 부쉬 드 노엘 · 1.9초 · Loop 끄기

`S38_hidden_yule_log.wav` · 장작 모양의 케이크가 나올 때

```text
A tiny log rolls once on a wooden board with two mellow knocks, a brief cozy hearth crackle and a warm low marimba flourish. Special Yule log cake reveal. No speech or music bed.
```

<a name="s39"></a>

### S39 · H06 성탄절 과일 리스 · 1.8초 · Loop 끄기

`S39_hidden_fruit_wreath.wav` · 과일 리스가 완성될 때

```text
A quick swirl of delicate leaf rustle, three rounded berry pops, then a bright little handbell resolves the gesture. Joyful Christmas fruit wreath reward, centered and clear. No speech or backing music.
```


## 꽝 레시피

<a name="s40"></a>

### S40 · F01 넘쳐 버린 우유빵 · 1.0초 · Loop 끄기

`S40_fail_milk.wav` · 우유 세 개를 버터 없이 구울 때

```text
Milk foam suddenly bubbles up and flops over the rim of a tiny bowl, two bubbly blups and a deflated puff. Cute, gentle kitchen mishap. No big spill, alarm, speech or music.
```

<a name="s41"></a>

### S41 · F02 돌덩이 치즈빵 · 0.9초 · Loop 끄기

`S41_fail_cheese.wav` · 치즈 세 개를 버터 없이 구울 때

```text
A comically rock-hard little bread roll drops on a wooden board with a solid low thunk, then one much smaller stone-like bounce. Dry, playful and safe. No smashing, speech or music.
```

<a name="s42"></a>

### S42 · F03 터진 딸기빵 · 0.9초 · Loop 끄기

`S42_fail_strawberry.wav` · 딸기 세 개를 버터 없이 구울 때

```text
One overfilled strawberry bun gives a tiny squeak, pops, and ends in a soft jam splat. Gentle slapstick bakery game sound, close and clean. No loud bang, alarm, speech or music.
```

<a name="s43"></a>

### S43 · F04 새까만 꿀빵 · 1.1초 · Loop 끄기

`S43_fail_honey.wav` · 꿀 세 개를 버터 없이 구울 때

```text
A short caramel sizzle quickly fizzles into a tiny dry puff of smoke and a faint brittle crackle. A mildly comic burnt honey bun mishap. No fire alarm, coughing, speech or music.
```

<a name="s44"></a>

### S44 · F05 축축한 사과빵 · 1.0초 · Loop 끄기

`S44_fail_apple.wav` · 사과 세 개를 버터 없이 구울 때

```text
One soggy little apple bun sags with a soft squish on a plate, then a solitary low juice drip lands. Cute, understated kitchen mishap, no chewing, speech or music.
```


## 발견과 배달

<a name="s45"></a>

### S45 · 새 레시피 등록 · 0.6초 · Loop 끄기

`S45_recipe_new.wav` · 일반·히든·꽝이 도감에 처음 기록될 때

```text
A short, satisfying rubber stamp presses onto a thick recipe card with one padded ka-chunk and a tiny paper rebound. Warm, dry and quiet enough after a reward. No bells, voices or music.
```

<a name="s46"></a>

### S46 · 트리 집 배달 · 1.1초 · Loop 끄기

`S46_delivery.wav` · 구운 빵을 건네고 별을 받을 때

```text
A paper-wrapped bread parcel rustles as it lands on a wooden doorstep, followed by a friendly little brass doorbell chime. Cozy, clear delivery reward. No footsteps, voices or backing music.
```

<a name="s47"></a>

### S47 · 트리 집에 불 켜기 · 0.7초 · Loop 끄기

`S47_light_on.wav` · 처음 네 번의 배달마다 전구가 하나씩 켜질 때

```text
One tiny switch clicks and a warm, soft glass ping glows briefly like a Christmas light coming on. Small and gentle, clean short tail. No electrical hum, voices or music.
```

<a name="s48"></a>

### S48 · 크리스마스 빵 축제 · 2.8초 · Loop 끄기

`S48_festival.wav` · 다섯 번째 배달로 트리 집이 모두 밝혀질 때

```text
A joyful Christmas bakery victory sting. A tiny parcel thump opens into rising sleigh bells, three bright handbell chords and a soft paper confetti flutter. Original, warm, decisive ending. No crowd, voices or song.
```

<a name="s49"></a>

### S49 · 제빵 명장 달성 · 2.5초 · Loop 끄기

`S49_book_complete.wav` · 도감의 마지막 한 칸을 채워 55종을 모두 모을 때

```text
A firm wooden stamp seals a recipe book, then a proud four-note celesta flourish resolves with one golden brass bell. Intimate, magical master baker achievement cue. No cheering, speech or backing track.
```


## 마을 환경음

<a name="s50"></a>

### S50 · 눈꽃 마을 환경음 · 20초 · Loop 켜기

`S50_village_winter.wav` · 마을을 걷거나 멈춰 있을 때 작게 이어지는 배경

```text
A seamless stereo loop of very soft, sheltered winter air in a snow-covered pine grove at dusk. A quiet continuous, fine, velvety rustle with an even level and no identifiable events. Match the beginning and end exactly. No footsteps, snow crunches, birds, wildlife, gusts, water, vehicles, traffic, low rumble, drone, machinery, bells, voices or music.
```

[게임 소개와 조작법으로 돌아가기](README.md)
