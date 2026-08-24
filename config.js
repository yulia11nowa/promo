module.exports = {
  // Ссылка на страницу управления промокодами в панели Tilda для вашего проекта.
  // Настройки сайта -> Платежные системы -> Промокоды
  PROMOCODES_URL: 'https://tilda.ru/projects/payments/promocodes/?projectid=YOUR_PROJECT_ID',

  PROMOCODE_PREFIX: 'СКИДКА',
  DEFAULT_DISCOUNT: 500,

  PAUSE_MIN_MS: 700,
  PAUSE_MAX_MS: 1000,

  selectors: {
    // "Добавить промокод" — это <a class="ss-btn js-create-button">, не <button>.
    addPromocodeLink: { role: 'link', name: 'Добавить промокод' },
    // <label> в форме Tilda не связаны с полями через for/id, поэтому используем name.
    codeFieldSelector: 'input[name="promocodes[code]"]',
    discountFieldSelector: 'input[name="promocodes[discount]"]',
    submitButton: { role: 'button', name: 'Добавить' },
    codeCellSelector: '.td-promocode__code',
  },
};
