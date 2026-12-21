const rubles = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** Деньги храним в копейках целым числом, в рубли переводим только при выводе. */
export function formatMoney(kopecks: number): string {
  return rubles.format(kopecks / 100);
}

const pluralRules = new Intl.PluralRules("ru-RU");

/** plural(9, "позиция", "позиции", "позиций") → «9 позиций» */
export function plural(count: number, one: string, few: string, many: string): string {
  const rule = pluralRules.select(count);
  const word = rule === "one" ? one : rule === "few" ? few : many;
  return `${count}\u00A0${word}`;
}

export function positions(count: number): string {
  return plural(count, "позиция", "позиции", "позиций");
}

/** «2-3 рабочих дня» → «2–3 рабочих дня» */
export function formatEta(eta: string): string {
  return eta.replace(/(\d)-(\d)/g, "$1–$2");
}

/** Ставит точку в конце, если её ещё нет: «4 шт.» и «3 позиции» должны читаться одинаково. */
export function sentence(text: string): string {
  return text.endsWith(".") ? text : `${text}.`;
}

/** Не даёт единице оторваться от числа при переносе: «3000 мм», «3 м». */
export function keepUnits(name: string): string {
  return name.replace(/(\d) (мм|м)(?![а-яё])/g, "$1\u00A0$2");
}
