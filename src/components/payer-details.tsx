import type { SourceOrder } from "@/domain/order";

export function PayerDetails({ payer }: { payer: SourceOrder["payer"] }) {
  const details = [
    ["Организация", payer.name],
    ["ИНН", payer.inn],
    ["КПП", payer.kpp],
    ["Адрес", payer.address],
    ["Почта", payer.email],
  ];

  return (
    <section aria-labelledby="payer" className="mt-12 xl:mt-16">
      <h2 id="payer" className="text-3xl font-bold">
        Реквизиты плательщика
      </h2>
      <p className="mt-2 leading-relaxed text-muted">
        Эти данные указаны в счёте. Проверьте их до оплаты.
      </p>
      <dl className="mt-6 grid gap-x-10 gap-y-5 sm:grid-cols-2 xl:grid-cols-[repeat(5,auto)] xl:justify-between">
        {details.map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="mt-0.5 font-medium break-words">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-8 text-sm text-muted">{payer.note}</p>
    </section>
  );
}
