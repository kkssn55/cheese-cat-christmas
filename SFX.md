# 치즈냥의 크리스마스 선물 대소동 · 효과음 제작 목록

**ElevenLabs Sound Effects용 영문 프롬프트 50개** · 단발 49개 · 환경음 루프 1개 · 권장 길이 합계 68.1초

**게임에 50종 적용 완료** · [게임 ZIP 다운로드](https://github.com/kkssn55/cheese-cat-christmas/archive/refs/heads/main.zip)

압축을 풀고 `SFX.html`에서 번호나 이름을 검색한 뒤 **게임 소리 듣기**를 누르세요. 게임에 들어간 음원과 같은 소리가 재생됩니다. **S50**은 20초마다 반복합니다. 멈추려면 **멈추기**를 누르거나 다른 항목을 고르세요.

원본 WAV 50개를 장면별로 음량을 조정한 뒤 스테레오 MP3로 변환해 `index.html`과 `SFX.html`에 각각 넣었습니다. 게임은 `index.html` 하나로 실행됩니다. 아래 길이는 ElevenLabs 생성 권장값입니다. 빠른 반응을 위해 앞부분의 무음을 줄인 파일은 재생 길이가 조금 짧습니다. 눈길 소리 S11의 날카로운 고음을 줄였고, 돌길 소리 S14는 한 걸음에 한 번만 들리도록 두 번 울리던 구간에서 한 번만 살렸습니다.

**내 작업 기록**은 교체용 소리를 만들 때 직접 체크하는 개인 목록입니다. 브라우저에 저장되고 CSV로 내보낼 수 있습니다. 체크하거나 다른 음원을 선택해도 게임에 적용된 소리는 그대로입니다.

## 먼저 들어 볼 소리

치즈냥의 목소리와 마을의 분위기를 맞추기 좋은 순서입니다.

1. [**S16 치즈냥**](#s16)에서 짧고 다정한 인사 소리를 고릅니다. [S17](#s17)도 같은 고양이처럼 들리는 녹음을 고릅니다.
2. [**S11 눈길**](#s11)과 [**S18 우유**](#s18)로 여러 번 들어도 부담 없는 소리의 크기와 질감을 정합니다.
3. [**S23 별빛 버터**](#s23)와 [**S31 빵 완성**](#s31)을 비교합니다. 희귀 재료는 맑게 올라가고 빵은 오븐 종이 한 번 울립니다.
4. [**S50 마을 환경음**](#s50)을 작게 깔고 앞의 다섯 소리를 휴대폰에서도 구분할 수 있는지 들어 봅니다.

## 교체용 소리 생성과 저장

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

- **발걸음과 인사**는 같은 파일이 연달아 나오지 않도록 바꿔 재생합니다. 멈추면 발소리도 멈춥니다. 소리 끄기는 무음, 다시 켤 때는 S02를 씁니다. 동작 전용 효과가 있으면 일반 버튼음은 생략합니다.
- **별빛 버터**는 획득 후 배달 두 번과 버터 사용을 모두 마쳐 다시 나타날 때 S24를 한 번 재생합니다. 처음 마을에 들어올 때는 생략합니다.
- **오븐의 굽기 시간은 2.2초**입니다. 시작할 때 S29, 0.35초 뒤 S30을 시작해 2.15초쯤 마칩니다. 결과 화면이 뜨면 S31~S44 중 한 개만 재생합니다.
- **일반 빵 44종**은 S31을 공유합니다. 버터를 넣으면 일반 조합은 S32, 같은 재료 세 개를 구제하면 S33, 비밀 조합은 S34~S39를 씁니다. 버터 없이 비밀 조합을 넣어 일반 빵이 되면 S31을 씁니다. 꽝은 S40~S44 중 하나입니다.
- **도감에 처음 기록**되면 결과음이 잦아들 때 S45를 작게 넣습니다. 55번째 칸은 S49로 대체합니다. **배달 1~4회**는 S46 뒤에 S47, **5회**는 S48만, **6회 이후**는 S46만 재생합니다.
- **환경음**은 소리를 허용한 뒤 마을에서만 작게 재생합니다. 일시정지나 창 이탈, 음소거 때 멈춥니다. 다시 마을을 걸으면 멈췄던 구간부터 이어집니다.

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
One tiny kitten paw presses into fresh powder snow. A single airy, delicate compression crunch, very light and close. No second step, boots, animal voice, bell, wind or music.
```

<a name="s12"></a>

### S12 · 눈길 발소리 B · 0.5초 · Loop 끄기

`S12_snow_step_b.wav` · 조금 다져진 눈을 밟는 한 걸음

```text
One small kitten paw lands on lightly packed snow, making one soft, slightly deeper granular crunch. Close and dry. No footsteps in sequence, boots, meow, bell, wind or music.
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

### S18 · 우유 획득 · 0.6초 · Loop 끄기

`S18_pickup_milk.wav` · 우유 상자에서 우유 한 병을 얻을 때

```text
One small glass milk bottle lifted from a wooden crate. A gentle round glass clink and a tiny muffled milk slosh in a single beat. Close dry game pickup, no pouring, voices or music.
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

### S21 · 꿀 획득 · 0.7초 · Loop 끄기

`S21_pickup_honey.wav` · 꿀단지에서 꿀을 얻을 때

```text
One thick drop of honey stretches and falls into a little ceramic pot with a smooth, mellow sticky bloop. Warm, gently pitched down, close and clean. No bees, continuous dripping, voices or music.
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
A small wood-fired bread oven catches with a warm soft whoof, settles into fine crackling embers, then gently subsides. One short baking sound. No explosion, timer bell, voices or music.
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

### S33 · 꽝을 황금 빵으로 구제 · 1.5초 · Loop 끄기

`S33_butter_rescue.wav` · 같은 재료 세 개와 별빛 버터로 황금 빵이 나올 때

```text
A soft doughy wobble dips in pitch, then springs upward into a clear, golden oven ding. Playful near-miss turning into relief, one compact game reward. No alarm, speech or backing music.
```


## 히든 레시피

<a name="s34"></a>

### S34 · H01 치즈냥 버터쿠키 · 1.5초 · Loop 끄기

`S34_hidden_cat_cookie.wav` · 고양이 모양 쿠키를 발견할 때

```text
A wooden paw-shaped cookie stamp goes pat, a delicate buttery biscuit snaps, then a tiny brass cat collar bell gives one happy double jingle. Warm secret bakery reward. No meow, speech or music.
```

<a name="s35"></a>

### S35 · H02 첫눈 딸기 치즈케이크 · 1.8초 · Loop 끄기

`S35_hidden_snow_cake.wav` · 첫눈처럼 부드러운 치즈케이크가 나올 때

```text
A soft puff of powdered sugar floats over a tiny porcelain plate clink, ending in three weightless, descending glass sparkles like first snow. Delicate magical dessert reveal. No wind, speech or music bed.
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

### S50 · 눈꽃 마을 환경음 · 20.0초 · Loop 켜기

`S50_village_winter.wav` · 마을을 걷거나 멈춰 있을 때 작게 이어지는 배경

```text
Seamless stereo ambience loop of a sheltered snow-covered village at dusk. Barely audible winter air in distant pine trees, soft constant hush, even level from end to start. No gusts, distinct events, bells, steps, traffic, voices, animals or music.
```

[게임 소개와 조작법으로 돌아가기](README.md)
