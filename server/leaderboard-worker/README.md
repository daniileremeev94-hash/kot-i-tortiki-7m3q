# API рейтинга для «Кот и Тортики» (Cloudflare Worker + KV)

Заменяет старый открытый бакет `textdb.dev`, который мог перезаписать кто угодно.
Здесь каждый рекорд лежит под собственным ключом `score:<pid>`, а Worker проверяет
origin, формат ника и дистанции, ограничивает частоту запросов и не даёт понизить
чужой/свой рекорд.

## Текущий деплой

- URL: `https://cat-cakes-leaderboard.daniileremeev94.workers.dev`
- Аккаунт-поддомен: `daniileremeev94.workers.dev` (аккаунт `f010df9c4cacdb22f2aa48fcdca2d866`)
- KV namespace `LB`: `e38826ac83654ac68183629c81104d25` (уже вписан в `wrangler.toml`)
- Секрет `RL_SALT` установлен (`npx wrangler secret put RL_SALT`)
- Адрес подключён в `game/config.js` → `LB_API`, CSP в `game/index.html` уже
  разрешает именно этот домен Worker'а (и ничего больше).

## Что нужно

- Аккаунт Cloudflare (бесплатный тариф подходит)
- Node.js 18+ (или `npx`)
- Права на репозиторий игры

## Деплой (5 минут)

```bash
cd game/server/leaderboard-worker

# 1. Войти в Cloudflare (откроется браузер).
#    Если обычный вход ругается на invalid_request/порт — используйте
#    вход по коду: npx wrangler login --device
npx wrangler login

# 2. Создать KV-хранилище (уже создано для текущего деплоя)
npx wrangler kv namespace create LB
#    В выводе будет id = "..." — вставьте его в wrangler.toml вместо
#    REPLACE_WITH_YOUR_KV_NAMESPACE_ID

# 3. (необязательно, рекомендуется) соль для хеширования IP в rate-limit
npx wrangler secret put RL_SALT

# 4. Проверить, что ALLOWED_ORIGINS в wrangler.toml содержит
#    https://xx-2012-xx.github.io (схема + хост, без пути)

# 5. Задеплоить
npx wrangler deploy
```

Wrangler выведет адрес вида
`https://cat-cakes-leaderboard.<ваш-субдомен>.workers.dev`.

## Подключение к игре

1. Откройте `game/config.js` и впишите адрес:

```js
window.GAME_CONFIG = {
  LB_API: 'https://cat-cakes-leaderboard.<ваш-субдомен>.workers.dev'
};
```

2. Если используете **не** `*.workers.dev`, а свой домен — добавьте его в
   `connect-src` в `<meta http-equiv="Content-Security-Policy">` в `game/index.html`.
   Для `*.workers.dev` ничего менять не нужно.

3. Закоммитьте и запушьте `game/` — GitHub Pages обновится автоматически.
   Пока `LB_API` пустой, рейтинг работает в локальном режиме (рекорд виден
   только на устройстве, сетевых запросов нет).

## Проверка

```bash
curl https://cat-cakes-leaderboard.<ваш-субдомен>.workers.dev/scores
# {"v":1,"scores":[]}
```

Отправка с «чужого» origin (без заголовка из ALLOWED_ORIGINS) вернёт `403 origin_not_allowed`.

## API

- `GET /scores` → `{ "v": 1, "scores": [{ "p": "...", "n": "...", "d": 123, "t": 1766... }] }`
  (топ-200 по дистанции; публичные данные)
- `POST /score`, `content-type: application/json`, тело `{ "v": 1, "p": "p-...", "n": "Ник", "d": 123 }`
  → `{ "v": 1, "ok": true, "scores": [...] }`
  Ошибки: `400 bad_pid|bad_name|bad_json|bad_distance`, `403 origin_not_allowed`,
  `413 too_large`, `415 bad_content_type`, `429 rate_limited`.

Ограничения: ник 2–16 символов (буквы/цифры/пробел/`-`/`'`), дистанция — целое
1…999999, не больше 12 отправок в минуту с IP. Записи старше 90 дней без
обновлений удаляются автоматически.

## Что это НЕ решает

Дистанция считается на клиенте, поэтому настойчивый читер всё ещё может
подставить любое число в `d` (сервер проверит только формат). Полная защита
от накрутки требует серверной симуляции забега — для аркадного рейтинга это
обычно избыточно. Зато испортить/очистить рейтинг целиком, подделать или
удалить чужую запись через этот API уже нельзя.

Старые записи из `textdb.dev` не переносятся: этот бакет считался
скомпрометированным (открыт на запись) и отключён в коде игры.
