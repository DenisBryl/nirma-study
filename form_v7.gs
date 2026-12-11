/**
 * НИРМА · WTP-ИИ · v7 (RU)
 * Создаёт Google-форму v7 с новой таблицей ответов и принимает записи лендинга (doPost) в лист «landing».
 *
 * Как запустить (около 10 минут):
 *  1. script.google.com → «Новый проект» → удалить пример и вставить этот файл целиком. Сохранить.
 *  2. Вверху выбрать функцию buildFormRU → «Выполнить» → разрешить доступ к Формам и Таблицам.
 *     В «Журнале выполнения» появятся три ссылки:
 *       PREFILL — вставить в index.html в SURVEY.ru (как есть, с …=TEST на конце);
 *       FORM_EDIT — форма для проверки; SHEET — таблица с ответами и листом landing.
 *  3. «Начать развертывание» → «Новое развертывание» → тип «Веб-приложение»:
 *       Выполнять от имени: «Я»; У кого есть доступ: «Все». → «Развернуть».
 *     Скопировать URL, который кончается на /exec, и вставить в index.html в LOG_URL.
 *  4. Выполнить testLog → в листе landing должна появиться строка с event = test и chk_ok = TRUE.
 *  5. Открыть форму в режиме редактирования и проверить, что она опубликована и принимает ответы
 *     от всех, у кого есть ссылка (кнопка «Опубликовать» / «Настройки ответов» вверху).
 *
 * После изменения кода doPost нужно «Управление развертываниями» → карандаш → «Новая версия»,
 * иначе по старому URL работает старый код.
 */

/* Блоки раздела Ф4 */
const INCLUDE_VAM = true;     // воспринимаемая ценность ИИ-версии (Kim, Chan & Gupta, 2007), 4 пункта
const INCLUDE_MODEL = false;  // короткая форма модели руководителя (Items_Model1_v4), 12 пунктов, ЧЕРНОВОЙ перевод
const DEBRIEF_URL = '';       // адрес будущего разъяснения; пусто — фраза без ссылки

function buildFormRU() {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('FORM_ID')) {
    throw new Error('Форма уже создана (FORM_ID ' + props.getProperty('FORM_ID') + '). Чтобы создать новую, выполните resetProps().');
  }

  const form = FormApp.create('NIRMA WTP v7 RU — анкета');
  form.setTitle('Анкета исследования ФТМИ ИТМО')
      .setDescription('Последний шаг исследования, около 3 минут. Все вопросы, кроме последнего, обязательные.')
      .setCollectEmail(false)
      .setLimitOneResponsePerUser(false)
      .setAllowResponseEdits(false)
      .setShowLinkToRespondAgain(false)
      .setPublishingSummary(false)
      .setProgressBar(true)
      .setShuffleQuestions(false)
      .setConfirmationMessage(DEBRIEF_URL
        ? 'Спасибо! Ответы записаны. Когда сбор данных закончится, мы опубликуем короткое описание целей исследования и источников по адресу: ' + DEBRIEF_URL
        : 'Спасибо! Ответы записаны. Когда сбор данных закончится, мы опубликуем короткое описание целей исследования и источников.');
  try { form.setRequireLogin(false); } catch (e) { /* only in Google Workspace domains */ }

  const agree7 = ['1', '2', '3', '4', '5', '6', '7'];

  /* ---------- Ф1. Код ---------- */
  const codeItem = form.addTextItem()
    .setTitle('Код участника')
    .setHelpText('Заполнен автоматически, не меняйте его.')
    .setRequired(true);
  codeItem.setValidation(FormApp.createTextValidation()
    .setHelpText('Код должен начинаться так: XXXX-XXXX. Вернитесь на страницу исследования и нажмите «Скопировать».')
    .requireTextMatchesPattern('[A-Z0-9]{4}-[A-Z0-9]{4}\\..+')
    .build());

  /* ---------- Ф2. Ценовая лестница и интерес ---------- */
  form.addPageBreakItem().setTitle('Цены');
  form.addGridItem()
    .setTitle('Представьте, что доплата за ИИ-блок могла бы быть другой. Базовая версия всегда стоит 100 000 ₽. Какую версию вы выбрали бы при каждой цене версии с ИИ-блоком?')
    .setHelpText('Отметьте ответ в каждой строке. Строка — цена версии с ИИ-блоком.')
    .setRows(['100 000 ₽', '110 000 ₽', '120 000 ₽', '135 000 ₽', '150 000 ₽', '175 000 ₽', '200 000 ₽'])
    .setColumns(['Базовая', 'С ИИ-блоком'])
    .setRequired(true);
  form.addMultipleChoiceItem()
    .setTitle('Если бы такая программа существовала, вы рассмотрели бы поступление на неё в ближайшие 2 года?')
    .setChoiceValues(['Да', 'Возможно', 'Нет'])
    .setRequired(true);

  /* ---------- Ф3. Ожидания после манипуляции ---------- */
  form.addPageBreakItem().setTitle('Зарплаты и окупаемость');
  form.addTextItem()
    .setTitle('Представьте два похожих объявления о вакансии менеджера. В первом навыки работы с генеративным ИИ не требуются, зарплата 80 000 ₽ в месяц. Во втором они требуются. Какую зарплату, по-вашему, предлагают во втором объявлении? (₽ в месяц)')
    .setHelpText('Цифрами, без пробелов, например 85000.')
    .setRequired(true)
    .setValidation(FormApp.createTextValidation()
      .setHelpText('Введите число цифрами, без пробелов и букв, например 85000.')
      .requireNumberBetween(0, 10000000)
      .build());
  form.addMultipleChoiceItem()
    .setTitle('Как вы думаете, за какой срок доплата за ИИ-блок (20 000 ₽) окупилась бы за счёт более высокой зарплаты?')
    .setChoiceValues(['Меньше месяца', '1–3 месяца', '3–6 месяцев', '6–12 месяцев', '1–2 года', 'Больше 2 лет', 'Не окупилась бы'])
    .setRequired(true);

  /* ---------- Ф4. Ценность, доверие к тексту, модель ---------- */
  form.addPageBreakItem().setTitle('Оценки');
  if (INCLUDE_VAM) {
    form.addGridItem()
      .setTitle('Насколько вы согласны с каждым утверждением о версии с ИИ-блоком?')
      .setHelpText('1 — совершенно не согласен(на), 7 — полностью согласен(на).')
      .setRows([
        'PV1. По сравнению с доплатой, которую нужно внести, ИИ-блок стоит своих денег.',
        'PV2. По сравнению с усилиями, которых потребует ИИ-блок, он принесёт мне пользу.',
        'PV3. По сравнению со временем, которое займёт ИИ-блок, он того стоит.',
        'PV4. В целом версия с ИИ-блоком представляет для меня хорошую ценность.'])
      .setColumns(agree7)
      .setRequired(true);
  }
  form.addGridItem()
    .setTitle('Вспомните жёлтый блок с текстом об ИИ-блоке на странице программы. Насколько хорошо каждое слово описывает этот текст?')
    .setHelpText('1 — очень плохо, 7 — очень хорошо.')
    .setRows(['CR1. Точный', 'CR2. Подлинный', 'CR3. Правдоподобный'])
    .setColumns(agree7)
    .setRequired(true);
  if (INCLUDE_MODEL) {
    /* ЧЕРНОВОЙ перевод короткой формы Items_Model1_v4 (PU 3, OE 3, PV 3, WTP 3). Сверить с руководителем до сбора. */
    form.addGridItem()
      .setTitle('Насколько вы согласны с каждым утверждением о программе с ИИ-блоком?')
      .setHelpText('1 — совершенно не согласен(на), 7 — полностью согласен(на).')
      .setRows([
        'PU2. Эта программа будет полезна мне в решении моих задач.',
        'PU3. Эта программа поможет мне лучше выполнять мои задачи.',
        'PU4. Эта программа поможет мне легче справляться с задачами в жизни и на работе.',
        'OE1. Если я пройду эту программу, у меня будет больше шансов на повышение зарплаты.',
        'OE2. Если я пройду эту программу, у меня будет больше шансов на повышение в должности.',
        'OE4. Эта программа повысит мою эффективность на работе.',
        'MPV1. Цена программы с ИИ-блоком разумна.',
        'MPV2. Программа с ИИ-блоком стоит своих денег.',
        'MPV3. При этой цене программа с ИИ-блоком даёт хорошую ценность.',
        'WTP1. Я готов(а) заплатить за программу с ИИ-блоком более высокую цену, чем за такую же программу без него.',
        'WTP2. Я готов(а) заплатить за программу с ИИ-блоком намного больше, чем за такую же программу без него.',
        'WTP3. Цена программы с ИИ-блоком должна была бы заметно вырасти, прежде чем я выбрал(а) бы программу без него.'])
      .setColumns(agree7)
      .setRequired(true);
  }

  /* ---------- Ф5. Проверка факта и завершение ---------- */
  form.addPageBreakItem().setTitle('Последние вопросы');
  form.addMultipleChoiceItem()
    .setTitle('О чём был жёлтый блок с текстом на странице программы?')
    .setChoiceValues([
      'О зарплатах в вакансиях, где требуются навыки работы с ИИ',
      'О том, как устроен ИИ-блок и когда проходят его модули',
      'Об отзывах выпускников',
      'О рейтинге программы',
      'Не помню'])
    .setRequired(true);
  form.addMultipleChoiceItem()
    .setTitle('Во время прохождения вы обсуждали задание с кем-то или видели экран другого участника?')
    .setChoiceValues(['Да', 'Нет'])
    .setRequired(true);
  form.addParagraphTextItem()
    .setTitle('Как вы думаете, что проверяло это исследование?')
    .setHelpText('Необязательный вопрос.')
    .setRequired(false);

  /* ---------- Таблица: ответы формы + журнал лендинга ---------- */
  const ss = SpreadsheetApp.create('NIRMA WTP v7 RU — ответы и журнал');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
  const log = ss.insertSheet('landing');
  log.appendRow(['server_time', 'event', 'id', 'g', 'src', 'choice', 'cert', 'lang', 'code', 'test', 'v', 'client_time', 'chk_ok']);
  log.getRange('B:L').setNumberFormat('@');
  log.setFrozenRows(1);

  try { if (typeof form.setPublished === 'function') form.setPublished(true); } catch (e) { /* older API: forms are published by default */ }
  form.setAcceptingResponses(true);

  props.setProperty('FORM_ID', form.getId());
  props.setProperty('SS_ID', ss.getId());

  const prefill = form.createResponse().withItemResponse(codeItem.createResponse('TEST')).toPrefilledUrl();
  console.log('PREFILL (в SURVEY.ru): ' + prefill);
  console.log('FORM_EDIT: ' + form.getEditUrl());
  console.log('FORM_PUBLIC: ' + form.getPublishedUrl());
  console.log('SHEET: ' + ss.getUrl());
}

/* Запись лендинга: событие prog (показана страница программы), choice (сделан выбор), done (указана уверенность). */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const d = JSON.parse(e && e.postData && e.postData.contents ? e.postData.contents : '{}');
    const s = v => (v === undefined || v === null) ? '' : String(v).slice(0, 500);
    const ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SS_ID'));
    ss.getSheetByName('landing').appendRow([
      new Date(), s(d.event), s(d.id), s(d.g), s(d.src), s(d.choice), s(d.cert), s(d.lang), s(d.code),
      d.test === true, s(d.v), s(d.ts), chkOk(s(d.code))
    ]);
    return ContentService.createTextOutput('ok');
  } catch (err) {
    return ContentService.createTextOutput('error: ' + err);
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

/* Проверка доступности из браузера: открыть URL …/exec — должно показать «ok v7». */
function doGet() {
  return ContentService.createTextOutput('ok v7');
}

/* Контрольная сумма строки-кода: сумма кодов символов полей 1–13 (через точку) по модулю 97. */
function chkOk(code) {
  const parts = String(code || '').split('~')[0].split('.');
  if (parts.length !== 14) return false;
  const body = parts.slice(0, 13).join('.');
  let n = 0;
  for (let i = 0; i < body.length; i++) n += body.charCodeAt(i);
  return ('0' + (n % 97)).slice(-2) === parts[13];
}

function testLog() {
  const code = 'TEST-0000.1c.1.7.ru.11.56743271.00100000.2402030.11.60,150000,-10,12.3618A7.300,95';
  let n = 0; for (let i = 0; i < code.length; i++) n += code.charCodeAt(i);
  const full = code + '.' + ('0' + (n % 97)).slice(-2);
  const out = doPost({ postData: { contents: JSON.stringify({
    event: 'test', id: 'TEST-0000', g: '1', src: 'c', choice: 'ai', cert: 7, lang: 'ru', code: full, test: true, v: 'v7', ts: new Date().toISOString()
  }) } });
  console.log(out.getContent() + ' · chk_ok = ' + chkOk(full));
}

/* Забыть созданные форму и таблицу (файлы не удаляются), чтобы buildFormRU() создал новые. */
function resetProps() {
  PropertiesService.getScriptProperties().deleteProperty('FORM_ID');
  PropertiesService.getScriptProperties().deleteProperty('SS_ID');
  console.log('Свойства очищены. Старые форма и таблица остались в Google Диске.');
}
