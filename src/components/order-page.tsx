import type { Metadata } from "next";
import { buildBuyerView } from "@/domain/buyer-view";
import type { Stage } from "@/domain/stages";
import { getOrder } from "@/server/orders";
import { DemoBar } from "./demo-bar";
import { ItemsTable } from "./items-table";
import { MoneyPanel } from "./money-panel";
import { PayerDetails } from "./payer-details";
import { StagePipe } from "./stage-pipe";
import { StatusSummary } from "./status-summary";

export async function orderMetadata(stage: Stage): Promise<Metadata> {
  const view = buildBuyerView(await getOrder(), stage);
  return { title: `${view.headline}. Заявка № ${view.number}` };
}

export async function OrderPage({ stage }: { stage: Stage }) {
  const order = await getOrder();
  const view = buildBuyerView(order, stage);

  return (
    <>
      <DemoBar stage={stage} />

      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-4 py-4 sm:px-8">
          <span className="font-semibold">Кабинет покупателя</span>
          <span className="text-sm text-muted">{order.payer.name}</span>
        </div>
      </header>

      <main>
        <div className="bg-white">
          <div className="mx-auto max-w-7xl px-4 pt-8 pb-10 sm:px-8 xl:pt-12 xl:pb-14">
            <div className="grid gap-10 xl:grid-cols-[1fr_22rem] xl:grid-rows-[auto_1fr] xl:gap-x-14">
              <StatusSummary view={view} />
              <div className="xl:col-start-2 xl:row-span-2 xl:row-start-1">
                <MoneyPanel view={view} invoiceNote={order.invoice.note} />
              </div>
              <StagePipe steps={view.steps} />
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-8 xl:py-14">
          <ItemsTable view={view} />
          <PayerDetails payer={order.payer} />
        </div>
      </main>
    </>
  );
}
