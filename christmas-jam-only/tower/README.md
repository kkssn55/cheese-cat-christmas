# 「한 층만 더」 Verse8 출품판 (VARCO 전용) · 본게임 재사용 금지

> VARCO Sound 음원은 상업적 이용이 금지됩니다. 이 폴더와 여기서 만든 ZIP은 Verse8 × VARCO 크리스마스 게임잼 출품에만 씁니다. `main`, `gh-pages`, itch.io에 올리지 않습니다.

```bash
bash christmas-jam-only/tower/build.sh /tmp/one-more-layer-verse8
```

- `cut.py`가 `../VARCO/`와 `../VARCO/v2/`의 원본을 잘라 `sfx/`에 48개를 만듭니다. 어느 원본의 어디를 썼는지는 `sfx.tsv`에 있습니다. 새 생성과 크레딧 사용은 없습니다. 합성음도 없습니다.
- 바람(S50)과 오븐(S30)은 원본의 고른 부분을 겹쳐 이은 16초 반복음입니다. 원본의 돌풍 한 번은 따로 잘라 게임의 돌풍 경고(S50G)로 씁니다.
- Perfect 음(S23)은 S36의 첼레스타 한 음에 S23의 크리스털을 얹었습니다. 게임이 연속 Perfect마다 음을 올립니다.
- 배경음악은 12/18에 만든 VARCO 메인 곡(`VARCO/game/BGM_main`)을 122.19초로 반복합니다.
- 게임 코드와 그림은 `prototype/bread-tower/`를 그대로 복사합니다. 다른 것은 `sounds.js`와, 랭킹을 Verse8 게임 서버에 잇는 `rank-link.js`·`server/`입니다.
- 크기는 숫자로 맞췄고 귀로 듣지는 못했습니다.
