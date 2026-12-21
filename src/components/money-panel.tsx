import type { BuyerView, PaymentState } from "@/domain/buyer-view";
import { formatMoney } from "@/domain/format";

const paymentTone: Record<PaymentState["tone"], string> = {
  idle: "text-ink",
  due: "text-ochre",
  paid: "text-petrol",
};

/** Деньги отдельно от хода заявки: сумма, состояние оплаты, счёт. */
export function MoneyPanel({ view, invoiceNote }: { view: BuyerView; invoiceNote: string }) {
  const { total, payment, invoice } = view;

  return (
    <section aria-label="Стоимость и оплата" className="rounded-md border border-line">
      <div className="p-5 sm:p-6">
        <h2 className="text-xl font-bold">{total.label}</h2>
        {total.kopecks !== null && (
          <p className="mt-1 text-4xl font-semibold tracking-tight whitespace-nowrap">
            {formatMoney(total.kopecks)}
          </p>
        )}
        <p className="mt-1">{total.scope}</p>
        {total.caveat && <p className="mt-3 text-sm leading-relaxed text-muted">{total.caveat}</p>}
      </div>

      <div className="border-t border-line p-5 sm:p-6">
        <p className="flex justify-between gap-4">
          <span>Оплата</span>
          <strong className={`font-semibold ${paymentTone[payment.tone]}`}>{payment.label}</strong>
        </p>
        <p className="mt-1 text-sm leading-relaxed text-muted">{payment.hint}</p>

        {invoice ? (
          <>
            <a
              href={invoice.url}
              download={invoice.fileName}
              className={`mt-5 block rounded-md border-2 border-petrol px-5 py-3 text-center font-medium ${
                payment.tone === "due"
                  ? "bg-petrol text-white hover:border-petrol-dark hover:bg-petrol-dark"
                  : "text-petrol hover:bg-paper"
              }`}
            >
              Скачать счёт, PDF
            </a>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {invoice.title} № {invoice.number}. {invoiceNote}
            </p>
          </>
        ) : (
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Скачать счёт можно будет здесь, когда подберём товары.
          </p>
        )}
      </div>
    </section>
  );
}
