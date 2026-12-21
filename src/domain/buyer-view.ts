import { formatEta, keepUnits, positions, sentence } from "./format";
import { isMatched, type MatchedItem, type SourceItem, type SourceOrder } from "./order";
import { stagePath, type Stage } from "./stages";

export type BuyerItem =
  | { kind: "offered"; id: number; source: MatchedItem; eta: string | null }
  | {
      kind: "waiting";
      id: number;
      source: SourceItem;
      /** Что происходит с позицией вместо цены и срока. */
      title: string;
      hint: string;
    };

export type StepState = "done" | "current" | "upcoming";

export interface Step {
  id: string;
  title: string;
  note: string;
  state: StepState;
  /** Доля заполнения текущего шага. Меньше единицы, только если её можно посчитать. */
  progress: number;
}

export interface PaymentState {
  label: string;
  hint: string;
  tone: "idle" | "due" | "paid";
}

export interface BuyerAction {
  label: string;
  href: string;
  primary: boolean;
}

export interface BuyerView {
  number: string;
  stage: Stage;
  headline: string;
  summary: string;
  next: string;
  /** null — от покупателя ничего не требуется. */
  request: string | null;
  actions: BuyerAction[];
  steps: Step[];
  total: { label: string; kopecks: number | null; scope: string; caveat: string | null };
  invoice: { title: string; number: string; url: string; fileName: string } | null;
  payment: PaymentState;
  items: BuyerItem[];
  offeredCount: number;
  footnote: string | null;
}

/** Собирает из данных учётной системы то, что видит покупатель на выбранном этапе. */
export function buildBuyerView(order: SourceOrder, stage: Stage): BuyerView {
  const items = order.items.map((item) => toBuyerItem(item, stage));
  const offered = items.filter((item) => item.kind === "offered");
  const waiting = items.filter((item) => item.kind === "waiting");
  const counts = { offered: offered.length, waiting: waiting.length, all: items.length };
  const totalKopecks = offered.reduce((sum, item) => sum + item.source.lineTotalKopecks, 0);

  return {
    number: order.number,
    stage,
    ...describeStage(stage, counts, waiting),
    actions: actionsFor(stage, counts.offered, counts.waiting),
    steps: buildSteps(stage, counts),
    total: describeTotal(stage, counts, totalKopecks),
    invoice:
      stage === "received"
        ? null
        : {
            title: isFinalInvoice(stage) ? "Счёт" : "Предварительный счёт",
            number: order.invoice.number,
            url: order.invoice.url,
            fileName: `Счёт ${order.invoice.number}.pdf`,
          },
    payment: describePayment(stage),
    items,
    offeredCount: counts.offered,
    footnote: describeFootnote(stage, waiting),
  };
}

interface Counts {
  offered: number;
  waiting: number;
  all: number;
}

type Waiting = Extract<BuyerItem, { kind: "waiting" }>;

function isFinalInvoice(stage: Stage): boolean {
  return stage === "invoiced" || stage === "shipping" || stage === "shipped";
}

function toBuyerItem(item: SourceItem, stage: Stage): BuyerItem {
  if (stage === "received") {
    return {
      kind: "waiting",
      id: item.id,
      source: item,
      title: "В очереди на подбор",
      hint: "Товар, цена и срок появятся здесь",
    };
  }
  if (isMatched(item)) {
    const eta = item.shippingEta === null ? null : formatEta(item.shippingEta);
    return {
      kind: "offered",
      id: item.id,
      source: item,
      eta: stage === "shipped" ? "Отгружено" : eta,
    };
  }
  if (isFinalInvoice(stage)) {
    return {
      kind: "waiting",
      id: item.id,
      source: item,
      title: "Подбираем отдельно",
      hint: "Не входит в этот счёт. Когда найдём товар, пришлём отдельное предложение",
    };
  }
  return {
    kind: "waiting",
    id: item.id,
    source: item,
    title: "Ищем товар у поставщиков",
    hint: "Цена и срок появятся, когда подберём",
  };
}

/** «Тройник DN160/110 45°, 4 шт.» либо «3 позиции», если их несколько. */
function nameWaiting(waiting: Waiting[]): string {
  if (waiting.length === 1) {
    const { clientName, quantity, unit } = waiting[0].source;
    return `${keepUnits(clientName)}, ${quantity}\u00A0${unit}`;
  }
  return positions(waiting.length);
}

function describeStage(
  stage: Stage,
  { offered, all }: Counts,
  waiting: Waiting[],
): Pick<BuyerView, "headline" | "summary" | "next" | "request"> {
  const rest = waiting.length > 0 ? nameWaiting(waiting) : null;

  switch (stage) {
    case "received":
      return {
        headline: "Заявка у нас, начинаем подбор",
        summary: `Получили все ${positions(all)}. Менеджер проверяет список и ищет товары у поставщиков.`,
        next: "По каждой позиции появятся товар, цена и срок отгрузки.",
        request: null,
      };
    case "matching":
      return {
        headline: `Подобрали ${offered} из ${positions(all)}`,
        summary: rest
          ? `Осталось найти: ${sentence(rest)} Остальные товары, цены и сроки уже можно посмотреть.`
          : "Все товары найдены, готовим предложение.",
        next: "Закончим подбор и попросим вас согласовать предложение.",
        request: null,
      };
    case "approval":
      return {
        headline: "Предложение ждёт вашего ответа",
        summary: rest
          ? `Подобрали ${positions(offered)}. Ещё ищем: ${sentence(rest)}`
          : `Подобрали все ${positions(offered)}.`,
        next: "После согласования подготовим итоговый счёт.",
        request: rest
          ? "Проверьте товары и цены ниже. Можно получить счёт на подобранное сейчас, а остальное мы предложим отдельно."
          : "Проверьте товары и цены ниже и согласуйте предложение.",
      };
    case "invoiced":
      return {
        headline: "Счёт готов, можно оплачивать",
        summary: `В счёт вошли ${positions(offered)}, которые вы согласовали. Сумма больше не изменится.`,
        next: "Когда оплата поступит, начнём готовить отгрузку.",
        request: "Скачайте счёт и оплатите его.",
      };
    case "shipping":
      return {
        headline: "Оплата получена, готовим отгрузку",
        summary: `Собираем ${positions(offered)}. Срок по каждой указан в списке и считается со дня оплаты.`,
        next: "Отметим здесь, когда товары будут отгружены.",
        request: null,
      };
    case "shipped":
      return {
        headline: "Заказ отгружен",
        summary: `Отгрузили все ${positions(offered)} из оплаченного счёта.`,
        next: rest
          ? "Продолжаем искать оставшееся и пришлём отдельное предложение."
          : "Заявка выполнена.",
        request: null,
      };
  }
}

function actionsFor(stage: Stage, offered: number, waiting: number): BuyerAction[] {
  if (stage !== "approval") return [];
  const approve: BuyerAction = {
    label: `Согласовать ${positions(offered)}`,
    href: stagePath("invoiced"),
    primary: true,
  };
  const wait: BuyerAction = {
    label: "Подождать остальное",
    href: stagePath("matching"),
    primary: false,
  };
  return waiting > 0 ? [approve, wait] : [approve];
}

function buildSteps(stage: Stage, { offered, all }: Counts): Step[] {
  // Индекс текущего шага. У отгруженной заявки текущего шага нет: пройдены все.
  const currentIndex: Record<Stage, number> = {
    received: 0,
    matching: 1,
    approval: 2,
    invoiced: 3,
    shipping: 4,
    shipped: 5,
  };

  const definitions: { id: string; title: string; notes: Record<StepState, string> }[] = [
    {
      id: "received",
      title: "Заявка принята",
      notes: { done: positions(all), current: positions(all), upcoming: "" },
    },
    {
      id: "matching",
      title: "Подбор товаров",
      notes: {
        done: `Подобрали ${offered} из ${all}`,
        current: `Готово ${offered} из ${all}`,
        upcoming: "Товары, цены и сроки",
      },
    },
    {
      id: "approval",
      title: "Ваше согласование",
      notes: {
        done: `Согласовано ${positions(offered)}`,
        current: "Ждём ваш ответ",
        upcoming: "Понадобится ваш ответ",
      },
    },
    {
      id: "invoice",
      title: "Итоговый счёт",
      notes: {
        done: "Счёт выставлен",
        current: "Счёт выставлен",
        upcoming: "После согласования",
      },
    },
    {
      id: "shipping",
      title: "Отгрузка",
      notes: { done: "Отгружено", current: "Собираем товары", upcoming: "После оплаты" },
    },
  ];

  return definitions.map(({ id, title, notes }, index) => {
    const current = currentIndex[stage];
    const state: StepState = index < current ? "done" : index === current ? "current" : "upcoming";
    return {
      id,
      title,
      state,
      note: notes[state],
      progress: state === "current" && id === "matching" ? offered / all : 1,
    };
  });
}

function describeTotal(stage: Stage, counts: Counts, kopecks: number): BuyerView["total"] {
  if (stage === "received") {
    return {
      label: "Стоимость",
      kopecks: null,
      scope: "Пока не рассчитана",
      caveat: "Сумма появится, когда подберём первые товары.",
    };
  }
  if (isFinalInvoice(stage)) {
    return {
      label: stage === "invoiced" ? "К оплате" : "Сумма счёта",
      kopecks,
      scope: `За ${positions(counts.offered)}`,
      caveat: null,
    };
  }
  return {
    label: "Предварительный итог",
    kopecks,
    scope: `За ${counts.offered} из ${positions(counts.all)}`,
    caveat:
      counts.waiting > 0
        ? `Ещё ${positions(counts.waiting)} пока без цены. Когда подберём товар, итог изменится.`
        : null,
  };
}

function describePayment(stage: Stage): PaymentState {
  switch (stage) {
    case "received":
      return { label: "Не требуется", hint: "Счёта пока нет.", tone: "idle" };
    case "matching":
    case "approval":
      return {
        label: "Не оплачено",
        hint: "Платить пока не нужно, дождитесь итогового счёта.",
        tone: "idle",
      };
    case "invoiced":
      return { label: "Не оплачено", hint: "Счёт итоговый, его можно оплатить.", tone: "due" };
    case "shipping":
    case "shipped":
      return { label: "Оплачено", hint: "Оплата по счёту получена.", tone: "paid" };
  }
}

function describeFootnote(stage: Stage, waiting: Waiting[]): string | null {
  if (stage === "received" || waiting.length === 0) return null;
  const rest = nameWaiting(waiting);
  return isFinalInvoice(stage)
    ? `Не вошло в счёт: ${sentence(rest)} Предложим отдельно.`
    : `Пока без цены: ${sentence(rest)} В итог не входит.`;
}
