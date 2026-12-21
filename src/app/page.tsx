import { OrderPage, orderMetadata } from "@/components/order-page";
import { SOURCE_STAGE } from "@/domain/stages";

export const generateMetadata = () => orderMetadata(SOURCE_STAGE);

/** Состояние из исходных данных: подобраны 9 позиций из 10. */
export default function Home() {
  return <OrderPage stage={SOURCE_STAGE} />;
}
