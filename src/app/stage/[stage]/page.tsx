import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OrderPage, orderMetadata } from "@/components/order-page";
import { isStage, STAGES } from "@/domain/stages";

/** Этапы известны заранее: страницы собираются статически, остальные адреса дают 404. */
export const ensureStatic = "navigation";

export function generateStaticParams() {
  return STAGES.map((stage) => ({ stage }));
}

export async function generateMetadata({ params }: PageProps<"/stage/[stage]">): Promise<Metadata> {
  const { stage } = await params;
  return isStage(stage) ? orderMetadata(stage) : {};
}

export default async function StagePage({ params }: PageProps<"/stage/[stage]">) {
  const { stage } = await params;
  if (!isStage(stage)) notFound();
  return <OrderPage stage={stage} />;
}
