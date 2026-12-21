import type { BuyerItem, BuyerView } from "@/domain/buyer-view";
import { formatMoney, keepUnits, positions } from "@/domain/format";

/*
 * Одна разметка на все экраны. На телефоне строки таблицы показаны блоками,
 * поэтому роли указаны явно: иначе браузер перестаёт считать это таблицей.
 */
export function ItemsTable({ view }: { view: BuyerView }) {
  return (
    <section aria-labelledby="items">
      <h2 id="items" className="text-3xl font-bold">
        Товары в заявке
      </h2>
      <p className="mt-2 max-w-[70ch] leading-relaxed text-muted">
        Название у поставщика может отличаться от вашего. Например, Ду110 и DN110 обозначают один и тот
        же диаметр.
      </p>

      <table role="table" className="mt-6 block w-full border-t-2 border-ink bg-white xl:table">
        <thead role="rowgroup" className="sr-only xl:not-sr-only xl:table-header-group">
          <tr role="row" className="text-left text-sm text-muted">
            <Heading className="w-12 pl-5">№</Heading>
            <Heading className="w-[23%]">Вы указали в заявке</Heading>
            <Heading className="pl-12">Подобрали для вас</Heading>
            <Heading className="text-right">Кол-во</Heading>
            <Heading className="text-right">Цена</Heading>
            <Heading className="text-right">Сумма</Heading>
            <Heading className="w-52 pr-5 pl-6">Срок отгрузки</Heading>
          </tr>
        </thead>
        <tbody role="rowgroup" className="block xl:table-row-group">
          {view.items.map((item) => (
            <ItemRow key={item.id} item={item} />
          ))}
        </tbody>
      </table>

      {view.total.kopecks !== null && (
        <div className="border-t-2 border-ink bg-white px-4 py-5 sm:px-5">
          <p className="flex flex-wrap items-baseline justify-between gap-x-6">
            <span className="font-semibold">
              {view.total.label} за {positions(view.offeredCount)}
            </span>
            <strong className="text-2xl font-semibold whitespace-nowrap">
              {formatMoney(view.total.kopecks)}
            </strong>
          </p>
          {view.footnote && <p className="mt-2 leading-relaxed text-ochre">{view.footnote}</p>}
        </div>
      )}
    </section>
  );
}

function Heading({ children, className = "" }: { children: string; className?: string }) {
  return (
    <th role="columnheader" scope="col" className={`px-3 py-3 font-normal ${className}`}>
      {children}
    </th>
  );
}

/* На телефоне строка — сетка: названия во всю ширину, ниже «8 шт. × 2 038 ₽» и сумма справа. */
const wide = "col-span-3 xl:table-cell xl:px-3 xl:py-4";
const number = "mt-3 whitespace-nowrap xl:mt-0 xl:table-cell xl:px-3 xl:py-4 xl:text-right";
const shipping = `${wide} mt-1 text-sm xl:mt-0 xl:pr-5 xl:pl-6`;

function ItemRow({ item }: { item: BuyerItem }) {
  const { source } = item;
  const waiting = item.kind === "waiting";

  return (
    <tr
      role="row"
      className={`relative grid grid-cols-[auto_auto_1fr] border-t border-line py-5 pr-4 pl-12 align-top first:border-t-0 sm:pr-5 xl:table-row xl:p-0 xl:first:border-t ${
        waiting ? "hatch" : ""
      }`}
    >
      <td
        role="cell"
        className="absolute top-5 left-4 text-muted sm:left-5 xl:static xl:table-cell xl:py-4 xl:pl-5"
      >
        {item.id}
      </td>

      <td role="cell" className={wide}>
        <MobileLabel>Вы указали в заявке</MobileLabel>
        <span className="leading-snug">{keepUnits(source.clientName)}</span>
      </td>

      <td role="cell" className="relative col-span-3 mt-3 pl-8 xl:table-cell xl:py-4 xl:pr-3 xl:pl-12">
        <span aria-hidden className="link-pipe" data-open={waiting} />
        {item.kind === "offered" ? (
          <>
            <MobileLabel>Подобрали для вас</MobileLabel>
            <span className="block leading-snug font-semibold">{keepUnits(item.source.supplierName)}</span>
            <span className="mt-1 block text-sm text-muted">Артикул {item.source.supplierSku}</span>
          </>
        ) : (
          <>
            <span className="block leading-snug font-semibold text-ochre">{item.title}</span>
            <span className="mt-1 block text-sm leading-relaxed">{item.hint}</span>
          </>
        )}
      </td>

      <td role="cell" className={number}>
        {source.quantity}&nbsp;{source.unit}
      </td>

      {item.kind === "offered" ? (
        <>
          <td
            role="cell"
            className={`${number} before:px-1.5 before:text-muted before:content-['×'] xl:before:content-none`}
          >
            {formatMoney(item.source.unitPriceKopecks)}
          </td>
          <td role="cell" className={`${number} text-right font-semibold`}>
            {formatMoney(item.source.lineTotalKopecks)}
          </td>
          <td role="cell" className={shipping}>
            <span className="text-muted xl:hidden">Отгрузка: </span>
            {item.eta ?? "Уточняем у поставщика"}
          </td>
        </>
      ) : (
        <>
          <td role="cell" colSpan={2} className={`${number} col-span-2 text-right`}>
            Цена пока неизвестна
          </td>
          <td role="cell" className={shipping}>
            Срок пока неизвестен
          </td>
        </>
      )}
    </tr>
  );
}

function MobileLabel({ children }: { children: string }) {
  return <span className="mb-0.5 block text-sm text-muted xl:hidden">{children}</span>;
}
