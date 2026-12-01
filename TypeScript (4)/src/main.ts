interface OrderItem {
  id: number;
  title: string;
  unitPrice: number;
  quantity: number;
}

interface Order {
  id: number;
  customer: string;
  items: OrderItem[];
  discountPercent?: number;
}

type PriceFormatter = (value: number) => string;

type OrderPredicate = (order: Order) => boolean;

const orders: Order[] = [
  {
    id: 1,
    customer: "Иван Петров",
    discountPercent: 10,
    items: [
      { id: 101, title: "Клавиатура", unitPrice: 4500.5, quantity: 1 },
      { id: 102, title: "Мышь", unitPrice: 1500, quantity: 2 }
    ]
  },
  {
    id: 2,
    customer: "Анна Смирнова",
    items: [
      { id: 201, title: "Монитор", unitPrice: 12000, quantity: 1 },
      { id: 202, title: "Кабель HDMI", unitPrice: 350.99, quantity: 3 }
    ]
  },
  {
    id: 3,
    customer: "Олег Кузнецов",
    discountPercent: 5,
    items: [
      { id: 301, title: "Ноутбук", unitPrice: 65000, quantity: 1 },
      { id: 302, title: "Подставка", unitPrice: 1800, quantity: 1 },
      { id: 303, title: "SSD 1TB", unitPrice: 7500, quantity: 2 }
    ]
  }
];

function itemCost(item: OrderItem): number {
  return item.quantity * item.unitPrice;
}

function orderSubtotal(items: OrderItem[]): number {
  let result = 0;
  for (const item of items) {
    result += itemCost(item);
  }
  return result;
}

function withDiscount(amount: number, percent: number = 0): number {
  if (percent < 0 || percent > 100) {
    throw new Error("Процент скидки должен быть от 0 до 100");
  }
  const discountAmount = (amount * percent) / 100;
  return amount - discountAmount;
}

function formatPrice(value: number, currency: string = "RUB"): string {
  return `${value.toFixed(2)} ${currency}`;
}

function formatOrder(order: Order, formatter: PriceFormatter = formatPrice): string {
  const base = orderSubtotal(order.items);
  const percent = order.discountPercent ?? 0;
  const total = withDiscount(base, percent);
  return `Заказ №${order.id} для ${order.customer}: итого ${formatter(total)}`;
}

function selectItems(items: OrderItem[], predicate: (item: OrderItem) => boolean): OrderItem[] {
  const picked: OrderItem[] = [];
  for (const item of items) {
    if (predicate(item)) {
      picked.push(item);
    }
  }
  return picked;
}

function selectOrders(orders: Order[], predicate: OrderPredicate): Order[] {
  const picked: Order[] = [];
  for (const order of orders) {
    if (predicate(order)) {
      picked.push(order);
    }
  }
  return picked;
}

function sumValues(...values: number[]): number {
  let total = 0;
  for (const val of values) {
    total += val;
  }
  return total;
}

function mapOrderItems(
  items: OrderItem[],
  transform: (item: OrderItem) => OrderItem
): OrderItem[] {
  const result: OrderItem[] = [];
  for (const item of items) {
    result.push(transform(item));
  }
  return result;
}

function getOrderCode(value: string): string;
function getOrderCode(value: number): string;
function getOrderCode(value: string | number): string {
  if (typeof value === "string") {
    return `Строковый код: ${value}`;
  }
  return `Числовой код: ${value}`;
}

interface SearchOptions {
  minPrice: number;
  maxPrice: number;
}

function filterItemsByOptions(items: OrderItem[], options: SearchOptions): OrderItem[] {
  return items.filter(item => {
    const cost = itemCost(item);
    return cost >= options.minPrice && cost <= options.maxPrice;
  });
}

console.log("СВОдки");
for (const order of orders) {
  console.log(formatOrder(order));
}

const discountFormatter: PriceFormatter = (value) => `${(value * 0.9).toFixed(2)} руб. (со скидкой 10%)`;
console.log("Кастомный форматтер для заказа 1:");
console.log(formatOrder(orders[0], discountFormatter));

console.log("\n Выборка позиций");
const allItems: OrderItem[] = [];
for (const order of orders) {
  for (const item of order.items) {
    allItems.push(item);
  }
}

const expensiveItems = selectItems(allItems, item => item.unitPrice > 2000);
const manyItems = selectItems(allItems, item => item.quantity > 1);

console.log("Позиции дороже 2000:", expensiveItems.map(i => i.title));
console.log("Позиции в количестве > 1:", manyItems.map(i => i.title));

console.log("\n Выборка заказов");
const hasDiscountPredicate: OrderPredicate = (order) => order.discountPercent !== undefined;
const bigOrdersPredicate: OrderPredicate = (order) => orderSubtotal(order.items) > 5000;

console.log("Заказы со скидкой:", selectOrders(orders, hasDiscountPredicate).map(o => o.id));
console.log("Крупные заказы:", selectOrders(orders, bigOrdersPredicate).map(o => o.id));

console.log("\n Имена позиций");
const itemTitles: string[] = [];
for (const item of allItems) {
  itemTitles.push(item.title);
}
console.log(itemTitles);

console.log("\n Поиск позиции");
const foundItem = allItems.find(item => item.id === 202);
if (foundItem) {
  console.log("Найден товар:", foundItem.title);
} else {
  console.log("Товар с id 202 не найден");
}

const missingItem = allItems.find(item => item.id === 999);
if (missingItem) {
  console.log("Найден товар:", missingItem.title);
} else {
  console.log("Товар с id 999 не найден");
}

console.log("\n Rest-параметры");
console.log("Сумма без аргументов:", sumValues());
console.log("Сумма одного аргумента:", sumValues(100));
console.log("Сумма нескольких аргументов:", sumValues(100, 200, 300.5));

console.log("\n Преобразование позиций");
const inflatedItems = mapOrderItems(orders[0].items, (item) => ({
  ...item,
  unitPrice: item.unitPrice * 1.1
}));
console.log("Исходная цена первой позиции:", orders[0].items[0].unitPrice);
console.log("Увеличенная цена первой позиции:", inflatedItems[0].unitPrice);

console.log(getOrderCode("ORD-123"));
console.log(getOrderCode(456));

const filteredByObject = filterItemsByOptions(allItems, { minPrice: 1000, maxPrice: 5000 });
console.log("Позиции от 1000 до 5000:", filteredByObject.map(i => i.title));