import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import source from "@/data/order.json";
import { buildBuyerView } from "./buyer-view";
import { formatEta, formatMoney, positions } from "./format";
import { assertConsistent, type SourceOrder } from "./order";
import { SOURCE_STAGE, STAGES, stagePath, TRANSITIONS } from "./stages";

const order = source as SourceOrder;

describe("данные учётной системы", () => {
  it("сходятся: 9 позиций из 10 на 131 786 ₽", () => {
    expect(() => assertConsistent(order)).not.toThrow();
    expect(formatMoney(order.totalKopecks)).toBe("131\u00A0786\u00A0₽");
  });

  it("расхождение итога не проходит незамеченным", () => {
    expect(() => assertConsistent({ ...order, totalKopecks: 1 })).toThrow(/итог/);
  });

  it("PDF-счёт лежит по адресу из данных", () => {
    expect(existsSync(`public${order.invoice.url}`)).toBe(true);
  });
});

describe("исходное состояние", () => {
  const view = buildBuyerView(order, SOURCE_STAGE);

  it("показывает 9 предложений и одну ожидающую позицию", () => {
    expect(view.offeredCount).toBe(9);
    expect(view.items.filter((item) => item.kind === "waiting").map((item) => item.id)).toEqual([10]);
  });

  it("называет итог предварительным и предупреждает, что он изменится", () => {
    expect(view.total.label).toBe("Предварительный итог");
    expect(view.total.kopecks).toBe(13178600);
    expect(view.total.caveat).toMatch(/изменится/);
  });

  it("ничего не требует от покупателя", () => {
    expect(view.request).toBeNull();
    expect(view.actions).toEqual([]);
  });
});

describe("этапы", () => {
  it("до начала подбора нет ни суммы, ни счёта", () => {
    const view = buildBuyerView(order, "received");
    expect(view.total.kopecks).toBeNull();
    expect(view.invoice).toBeNull();
    expect(view.items.every((item) => item.kind === "waiting")).toBe(true);
  });

  it("после подбора сумма равна сумме в PDF на любом этапе", () => {
    for (const stage of STAGES.filter((stage) => stage !== "received")) {
      expect(buildBuyerView(order, stage).total.kopecks).toBe(order.totalKopecks);
    }
  });

  it("кнопки покупателя ведут только по разрешённым переходам", () => {
    for (const stage of STAGES) {
      const allowed = TRANSITIONS[stage].map(({ to }) => stagePath(to));
      for (const action of buildBuyerView(order, stage).actions) {
        expect(allowed).toContain(action.href);
      }
    }
  });

  it("оплата отмечена только после этапа счёта", () => {
    const paid = STAGES.filter((stage) => buildBuyerView(order, stage).payment.tone === "paid");
    expect(paid).toEqual(["shipping", "shipped"]);
  });

  it("одновременно активен не больше чем один шаг", () => {
    for (const stage of STAGES) {
      const current = buildBuyerView(order, stage).steps.filter((step) => step.state === "current");
      expect(current).toHaveLength(stage === "shipped" ? 0 : 1);
    }
  });
});

describe("форматирование", () => {
  it("склоняет позиции", () => {
    expect([1, 2, 9, 21].map(positions)).toEqual([
      "1\u00A0позиция",
      "2\u00A0позиции",
      "9\u00A0позиций",
      "21\u00A0позиция",
    ]);
  });

  it("ставит тире в сроках", () => {
    expect(formatEta("2-3 рабочих дня")).toBe("2–3 рабочих дня");
  });
});
