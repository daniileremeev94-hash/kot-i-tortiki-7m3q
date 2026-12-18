/* Настройки игры «Кот и Тортики».
 *
 * LB_API — адрес задеплоенного API рейтинга (Cloudflare Worker из папки
 * server/leaderboard-worker, см. game/SECURITY.md). Пример:
 *   LB_API: 'https://cat-cakes-leaderboard.ваш-субдомен.workers.dev'
 *
 * Если LB_API пустой — рейтинг работает в локальном режиме: рекорд виден
 * только на этом устройстве, никакие данные никуда не отправляются.
 *
 * Домен API должен быть разрешён в Content-Security-Policy (index.html,
 * директива connect-src). Для *.workers.dev это уже разрешено.
 */
window.GAME_CONFIG = {
  LB_API: 'https://cat-cakes-leaderboard.daniileremeev94.workers.dev'
};
