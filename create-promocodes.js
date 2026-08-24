const readline = require('readline');
const { chromium } = require('playwright');
const config = require('./config');

function ask(rl, question) {
  return new Promise((resolve) => rl.question(question, resolve));
}

async function askPositiveInt(rl, question) {
  while (true) {
    const answer = (await ask(rl, question)).trim();
    const value = Number(answer);
    if (Number.isInteger(value) && value > 0) return value;
    console.log('Нужно ввести целое число больше нуля.');
  }
}

async function askDiscount(rl, question, defaultValue) {
  while (true) {
    const answer = (await ask(rl, question)).trim();
    if (answer === '') return defaultValue;
    const value = Number(answer);
    if (Number.isFinite(value) && value > 0) return value;
    console.log('Нужно ввести число больше нуля или нажать Enter для значения по умолчанию.');
  }
}

function pause(minMs, maxMs) {
  const delay = minMs + Math.random() * (maxMs - minMs);
  return new Promise((resolve) => setTimeout(resolve, delay));
}

async function createPromocode(page, name, discount) {
  const { selectors } = config;

  const addLink = page.getByRole(selectors.addPromocodeLink.role, { name: selectors.addPromocodeLink.name });
  await addLink.click();

  const codeField = page.locator(selectors.codeFieldSelector);
  await codeField.waitFor({ state: 'visible' });
  await codeField.fill(name);

  const discountField = page.locator(selectors.discountFieldSelector);
  await discountField.fill(String(discount));

  const submitButton = page.getByRole(selectors.submitButton.role, { name: selectors.submitButton.name });
  await submitButton.click();

  // Форма должна закрыться, а кнопка добавления и созданный промокод — снова появиться в списке.
  await codeField.waitFor({ state: 'hidden' });
  await addLink.waitFor({ state: 'visible' });

  const createdCodeCell = page.locator(selectors.codeCellSelector).filter({ hasText: new RegExp(`^${name}$`) });
  await createdCodeCell.first().waitFor({ state: 'visible' });
}

async function main() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(config.PROMOCODES_URL);

  await ask(rl, 'Авторизуйтесь в Tilda в открывшемся браузере, затем нажмите Enter здесь, чтобы продолжить...\n');

  const startNumber = await askPositiveInt(rl, 'С какого номера начать? ');
  const count = await askPositiveInt(rl, 'Сколько промокодов создать? ');
  const discount = await askDiscount(
    rl,
    `Размер скидки? (по умолчанию ${config.DEFAULT_DISCOUNT}): `,
    config.DEFAULT_DISCOUNT,
  );

  rl.close();

  let lastSuccessful = null;
  let created = 0;

  for (let i = startNumber; i < startNumber + count; i += 1) {
    const name = `${config.PROMOCODE_PREFIX}${i}`;
    try {
      await createPromocode(page, name, discount);
      console.log(`✓ ${name} создан`);
      lastSuccessful = name;
      created += 1;
      await pause(config.PAUSE_MIN_MS, config.PAUSE_MAX_MS);
    } catch (error) {
      console.error(
        `Ошибка при создании ${name}. Последний успешно созданный: ${lastSuccessful ?? 'нет'}.`,
      );
      console.error(error.message);
      await browser.close();
      process.exit(1);
    }
  }

  console.log(`Готово. Создано ${created} промокодов.`);
  await browser.close();
}

main();
