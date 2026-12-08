import menu from "./delivery-menu.json";
import DeliveryContent from "./DeliveryContent";
import { getDeliveryCatalog } from "../lib/deliveryCatalog";

export default async function DeliveryPageBody() {
  const catalog = await getDeliveryCatalog(menu.products);
  return <DeliveryContent initialProducts={catalog.products} />;
}
