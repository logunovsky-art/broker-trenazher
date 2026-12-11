'use strict';

const yieldPrompt = 'Больше в процентах или в рублях на руки? После каких расходов?';
const callPhraseRules = [
  ['payback', /обеща\S* (?:\S+ ){0,3}(?:больше|выше)|(?:доход\S*|доходност\S*|прибыл\S*) (?:\S+ ){0,2}(?:выше|больше)|(?:больше|выше) (?:доход\S*|прибыл\S*)/, yieldPrompt],
  ['consult', /(?:обсуд\S*|посовет\S*|поговор\S*|спрош\S*) (?:\S+ ){0,3}(?:муж\S*|жен\S*|семь\S*|супруг\S*|родител\S*)|посовету\S*/],
  ['rate', /ипотек\S* (?:\S+ ){0,3}(?:дорог\S*|высок\S*)|ставк\S* (?:\S+ ){0,2}высок\S*/],
  ['agent_cheaper', /(?:агент\S*|риелтор\S*) (?:\S+ ){0,2}дешевле/],
  ['over_limit', /выше (?:\S+ ){0,2}бюджет\S*|в бюджет не (?:укладыва\S*|вписыва\S*)/],
  ['expensive', /дороговато|дорого(?: |$)|не по карману/],
  ['think', /подума\S*|(?:надо|нужно) подумать/],
  ['send_selection', /(?:скинь\S*|пришли\S*|пришл\S*|отправ\S*) (?:\S+ ){0,3}(?:вариант\S*|подборк\S*|ссылк\S*)/],
  ['busy', /перезвон\S*|не могу говорить|неудобно говор\S*/],
  ['handover_late', /(?:ключ\S*|срок\S*|сдач\S*) (?:\S+ ){0,3}(?:задерж\S*|перенес\S*|сдвин\S*)|задерж\S* (?:\S+ ){0,2}ключ\S*/],
  ['not_finished', /не достро\S*|долгостро\S*/],
  ['sell_first', /(?:сначала|сперва) (?:\S+ ){0,3}прода\S*/]
];
const callFillers = new Set('я мы мне у вы нам в на с и а по это то что как уже там вот ну пока очень просто меня бы к о для он она'.split(' '));

function lookupCallPhrase(raw, objections) {
  const query = obNormal(raw);
  if (!query) return null;
  const exact = objections.find(row => obNormal(row.text) === query);
  if (exact) return {entry:exact, question:exact.steps.clarify};
  for (const [id, pattern, prompt] of callPhraseRules) {
    if (!pattern.test(query)) continue;
    const entry = by(objections,id);
    if (entry) return {entry, question:prompt || entry.steps.clarify};
  }
  const tokens = value => obNormal(value).split(' ').filter(w => w.length > 2 && !callFillers.has(w));
  const words = [...new Set(tokens(query))];
  let best = null, highest = 0, tied = false;
  for (const entry of objections) {
    const terms = new Set(tokens(entry.text + ' ' + (obAliases[entry.id] || '')));
    const hits = words.filter(w => terms.has(w)).length;
    if (!hits || (words.length > 1 && (hits < 2 || hits * 2 < words.length))) continue;
    if (hits > highest) { highest = hits; best = entry; tied = false; }
    else if (hits === highest) tied = true;
  }
  return best && !tied ? {entry:best, question:best.steps.clarify} : null;
}

const priceReplies = [
  ['Только услышал цену', 'А на какую сумму вы ориентировались, когда начали смотреть?'],
  ['Уже посмотрел квартиру', 'А что вы рассчитывали увидеть за эти деньги?'],
  ['Сам упомянул другой дом', 'А что там предлагают за эту сумму?'],
  ['Хочет поискать дешевле', 'Что из того, что здесь понравилось, обязательно сохранить в следующем варианте?'],
  ['Считает вместе с ремонтом', 'Сколько у вас получилось вместе с отделкой и мебелью? Давайте сверим, что вошло в расчёт.'],
  ['Спрашивает про торг', 'Какую цену вы бы предложили собственнику? Я уточню, готов ли он её обсуждать.'],
  ['Покупает под сдачу', 'А какой доход на руки вы хотели бы получать при такой цене покупки?']
];

function priceReplyList(replies) {
  return replies.map(([when, phrase]) =>
    '<p><small>'+esc(when)+'</small><br>'+esc(phrase)+'</p>'
  ).join('');
}

const phraseInput = document.querySelector('#callPhrase');
const phraseAnswer = document.querySelector('#callPhraseResult');
function showCallPhrase() {
  const value = phraseInput.value.trim();
  phraseAnswer.replaceChildren();
  if (!value) return;
  const match = lookupCallPhrase(value,D.objections);
  if (!match) {
    phraseAnswer.textContent = 'Совпадения нет. Попробуй ключевые слова или открой «Возражения».';
    return;
  }
  const answer = match.entry.id === 'expensive'
    ? priceReplyList(priceReplies.slice(0,3)) +
      '<details><summary>Ещё варианты · 4</summary>'+priceReplyList(priceReplies.slice(3))+'</details>'
    : '<p class="feedback">'+esc(match.question)+'</p>';
  phraseAnswer.innerHTML = answer+'<button type="button" data-objection="'+esc(match.entry.id)+'">Подробнее · '+esc(match.entry.text)+'</button>';
}
phraseInput.addEventListener('input',showCallPhrase);
document.querySelector('#callDialog').addEventListener('close',()=>{
  phraseInput.value = '';
  phraseAnswer.replaceChildren();
});
