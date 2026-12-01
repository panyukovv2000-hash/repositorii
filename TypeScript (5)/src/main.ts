interface Product {
  id: number;
  title: string;
  price: number;
}

type CatalogState =
  | { status: "idle" }
  | { status: "loading"; startedAt: number }
  | { status: "success"; products: Product[]; loadedAt: number }
  | { status: "empty"; loadedAt: number }
  | { status: "error"; message: string; retryable: boolean };

function unhandledCase(value: never): never {
  throw new Error(`Необработанный вариант: ${String(value)}`);
}

function getStateMessage(state: CatalogState): string {
  if (state.status === "idle") {
    return "Каталог ожидает загрузки";
  }
  if (state.status === "loading") {
    return `Идёт загрузка каталога (старт: ${state.startedAt})`;
  }
  if (state.status === "success") {
    const count = state.products.length;
    let total = 0;
    for (const item of state.products) {
      total += item.price;
    }
    return `Загружено товаров: ${count}, общая стоимость: ${total}`;
  }
  if (state.status === "empty") {
    return `Каталог пуст (обновлено: ${state.loadedAt})`;
  }
  if (state.status === "error") {
    return `Ошибка: ${state.message}. Повтор возможен: ${state.retryable ? "да" : "нет"}`;
  }
  return unhandledCase(state);
}

const sampleProducts: Product[] = [
  { id: 1, title: "Клавиатура", price: 4500 },
  { id: 2, title: "Мышь", price: 2200 },
  { id: 3, title: "Коврик", price: 900 }
];

const idleState: CatalogState = { status: "idle" };
const loadingState: CatalogState = { status: "loading", startedAt: 1700000000 };
const successState: CatalogState = {
  status: "success",
  products: sampleProducts,
  loadedAt: 1700000005
};
const emptyState: CatalogState = { status: "empty", loadedAt: 1700000010 };
const errorState: CatalogState = {
  status: "error",
  message: "Нет связи с сервером",
  retryable: true
};

console.log(getStateMessage(idleState));
console.log(getStateMessage(loadingState));
console.log(getStateMessage(successState));
console.log(getStateMessage(emptyState));
console.log(getStateMessage(errorState));

function formatInputValue(value: string | number): string {
  if (typeof value === "string") {
    return value.trim().toUpperCase();
  }
  return value.toFixed(2);
}

console.log(formatInputValue("  catalog-01  "));
console.log(formatInputValue(19.5));

interface DiscountRule {
  code: string;
  discountPercent: number;
}

interface StockInfo {
  code: string;
  quantity: number;
}

type CatalogEntryInfo = DiscountRule | StockInfo;

function describeEntry(entry: CatalogEntryInfo): string {
  if ("discountPercent" in entry) {
    return `Скидка ${entry.discountPercent}% по коду ${entry.code}`;
  }
  return `Остаток ${entry.quantity} шт. по коду ${entry.code}`;
}

console.log(describeEntry({ code: "SALE10", discountPercent: 10 }));
console.log(describeEntry({ code: "ITEM-5", quantity: 14 }));

interface SearchFilter {
  query: string;
  maxPrice?: number;
}

function searchCatalog(input: string | SearchFilter, items: Product[]): Product[] {
  const query = typeof input === "string" ? input : input.query;
  const normalized = query.trim().toLowerCase();

  const result: Product[] = [];
  for (const item of items) {
    const titleMatches = item.title.toLowerCase().includes(normalized);
    if (!titleMatches) {
      continue;
    }
    if (typeof input === "string") {
      result.push(item);
      continue;
    }
    if (input.maxPrice !== undefined && item.price > input.maxPrice) {
      continue;
    }
    result.push(item);
  }
  return result;
}

console.log(searchCatalog("мышь", sampleProducts));
console.log(searchCatalog({ query: "", maxPrice: 3000 }, sampleProducts));

function isProduct(value: unknown): value is Product {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === "number" &&
    typeof candidate.title === "string" &&
    typeof candidate.price === "number"
  );
}

const rawData: unknown = { id: 10, title: "Монитор", price: 18000 };
const brokenData: unknown = { id: "10", title: "Монитор" };

if (isProduct(rawData)) {
  console.log(`Товар подтверждён: ${rawData.title} — ${rawData.price}`);
}
console.log(isProduct(brokenData));

type BaseCatalogRecord = {
  sku: string;
  createdAt: string;
};

type FeaturedFlags = {
  featured: boolean;
  rating: number;
};

type FeaturedCatalogRecord = BaseCatalogRecord & FeaturedFlags;

const featuredItem: FeaturedCatalogRecord = {
  sku: "SKU-777",
  createdAt: "2026-11-29",
  featured: true,
  rating: 4.8
};

console.log(`${featuredItem.sku} (${featuredItem.rating}): ${featuredItem.featured}`);