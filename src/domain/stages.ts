/**
 * Этап заявки глазами покупателя.
 * Оплата сюда не входит: это отдельный статус, см. PaymentState в buyer-view.ts.
 */
export const STAGES = [
  "received",
  "matching",
  "approval",
  "invoiced",
  "shipping",
  "shipped",
] as const;

export type Stage = (typeof STAGES)[number];

/** Этап, который соответствует исходным учебным данным: 9 из 10 подобраны. */
export const SOURCE_STAGE: Stage = "matching";

/** Куда заявка может перейти и что вызывает переход. */
export const TRANSITIONS: Record<Stage, { to: Stage; trigger: string }[]> = {
  received: [{ to: "matching", trigger: "менеджер взял заявку в работу" }],
  matching: [{ to: "approval", trigger: "подбор закончен или поиск части позиций затянулся" }],
  approval: [
    { to: "invoiced", trigger: "покупатель согласовал подобранные позиции" },
    { to: "matching", trigger: "покупатель решил подождать остальные" },
  ],
  invoiced: [{ to: "shipping", trigger: "поступила оплата" }],
  shipping: [{ to: "shipped", trigger: "товары переданы покупателю или перевозчику" }],
  shipped: [],
};

export const STAGE_TITLES: Record<Stage, string> = {
  received: "Заявка принята",
  matching: "Подбор товаров",
  approval: "Ваше согласование",
  invoiced: "Счёт готов",
  shipping: "Готовим отгрузку",
  shipped: "Отгружено",
};

export function isStage(value: string): value is Stage {
  return (STAGES as readonly string[]).includes(value);
}

export function stagePath(stage: Stage): string {
  return stage === SOURCE_STAGE ? "/" : `/stage/${stage}`;
}
