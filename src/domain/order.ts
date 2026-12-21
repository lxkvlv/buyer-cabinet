/** Форма данных, которую отдаёт учётная система. Файл src/data/order.json не меняем. */
export interface SourceItem {
  id: number;
  clientName: string;
  supplierName: string | null;
  supplierSku: string | null;
  quantity: number;
  unit: string;
  unitPriceKopecks: number | null;
  lineTotalKopecks: number | null;
  shippingEta: string | null;
  status: "matched" | "pending";
}

export interface SourceOrder {
  number: string;
  paymentStatus: "unpaid" | "paid";
  processedCount: number;
  totalCount: number;
  currency: "RUB";
  totalKopecks: number;
  payer: {
    name: string;
    inn: string;
    kpp: string;
    address: string;
    email: string;
    note: string;
  };
  invoice: { number: string; url: string; note: string };
  items: SourceItem[];
}

/** Позиция, по которой есть предложение: товар, цена и сумма заполнены. */
export interface MatchedItem extends SourceItem {
  status: "matched";
  supplierName: string;
  supplierSku: string;
  unitPriceKopecks: number;
  lineTotalKopecks: number;
}

export function isMatched(item: SourceItem): item is MatchedItem {
  return (
    item.status === "matched" &&
    item.supplierName !== null &&
    item.supplierSku !== null &&
    item.unitPriceKopecks !== null &&
    item.lineTotalKopecks !== null
  );
}

/**
 * Сверяет суммы и счётчики. Показать покупателю неверный итог хуже,
 * чем не показать страницу, поэтому расхождение считается ошибкой.
 */
export function assertConsistent(order: SourceOrder): SourceOrder {
  const matched = order.items.filter(isMatched);

  for (const item of matched) {
    if (item.unitPriceKopecks * item.quantity !== item.lineTotalKopecks) {
      throw new Error(`Заявка ${order.number}: не сходится сумма позиции ${item.id}`);
    }
  }

  const total = matched.reduce((sum, item) => sum + item.lineTotalKopecks, 0);
  if (total !== order.totalKopecks) {
    throw new Error(`Заявка ${order.number}: итог не равен сумме позиций`);
  }
  if (matched.length !== order.processedCount || order.items.length !== order.totalCount) {
    throw new Error(`Заявка ${order.number}: не сходится число позиций`);
  }
  return order;
}
