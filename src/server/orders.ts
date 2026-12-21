import source from "@/data/order.json";
import { assertConsistent, type SourceOrder } from "@/domain/order";

/**
 * Единственная точка доступа к данным заявки.
 * В прототипе читает учебный JSON. Для настоящего API меняется только этот файл.
 */
export async function getOrder(): Promise<SourceOrder> {
  return assertConsistent(source as SourceOrder);
}
