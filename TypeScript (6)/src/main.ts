interface Product {
  id: number;
  name: string;
  price: number;
  available: boolean;
  category?: string;
}

interface StorageEnvelope {
  version: number;
  products: Product[];
}

interface ValidationReport {
  validProducts: Product[];
  errors: string[];
}

const STORAGE_KEY = "catalog_products_v1";
const STORAGE_VERSION = 1;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function collectProductErrors(value: unknown, position: number): string[] {
  const label = `Запись #${position + 1}`;

  if (!isPlainObject(value)) {
    return [`${label}: элемент должен быть объектом`];
  }

  const problems: string[] = [];

  const validId =
    typeof value.id === "number" && Number.isInteger(value.id) && value.id > 0;
  if (!validId) {
    problems.push(`${label}: id должен быть положительным целым числом`);
  }

  const validName =
    typeof value.name === "string" && value.name.trim().length !== 0;
  if (!validName) {
    problems.push(`${label}: name должен быть непустой строкой`);
  }

  const validPrice =
    typeof value.price === "number" && Number.isFinite(value.price) && value.price >= 0;
  if (!validPrice) {
    problems.push(`${label}: price должен быть конечным неотрицательным числом`);
  }

  if (typeof value.available !== "boolean") {
    problems.push(`${label}: available должен быть булевым значением`);
  }

  const hasCategory = "category" in value && value.category !== undefined;
  if (hasCategory && typeof value.category !== "string") {
    problems.push(`${label}: category при наличии должен быть строкой`);
  }

  return problems;
}

function isProduct(value: unknown): value is Product {
  return collectProductErrors(value, 0).length === 0;
}

function isProductArray(value: unknown): value is Product[] {
  if (!Array.isArray(value)) {
    return false;
  }
  const items: unknown[] = value;
  for (const item of items) {
    if (!isProduct(item)) {
      return false;
    }
  }
  return true;
}

function validateCatalogList(value: unknown): ValidationReport {
  if (!Array.isArray(value)) {
    return {
      validProducts: [],
      errors: ["Ожидался массив товаров"]
    };
  }

  const entries: unknown[] = value;
  const validProducts: Product[] = [];
  const errors: string[] = [];
  const seenIds = new Set<number>();

  for (let index = 0; index < entries.length; index++) {
    const entry = entries[index];
    const fieldErrors = collectProductErrors(entry, index);

    if (fieldErrors.length > 0) {
      for (const err of fieldErrors) {
        errors.push(err);
      }
      continue;
    }

    if (!isProduct(entry)) {
      errors.push(`Запись #${index + 1}: не прошла проверку типа Product`);
      continue;
    }

    if (seenIds.has(entry.id)) {
      errors.push(`Запись #${index + 1}: повторяющийся id (${entry.id})`);
      continue;
    }

    seenIds.add(entry.id);
    validProducts.push(entry);
  }

  return { validProducts, errors };
}

function parseJsonText(rawText: string): unknown {
  return JSON.parse(rawText);
}

function importCatalogFromText(rawText: string): { products: Product[]; error: string | null } {
  let parsed: unknown;
  try {
    parsed = parseJsonText(rawText);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Некорректный JSON";
    return { products: [], error: `Ошибка синтаксиса JSON: ${message}` };
  }

  const report = validateCatalogList(parsed);
  if (report.errors.length > 0 || !isProductArray(report.validProducts)) {
    return { products: [], error: report.errors.join("; ") };
  }

  return { products: report.validProducts, error: null };
}

function saveCatalogToStorage(products: Product[]): { ok: boolean; error: string | null } {
  try {
    const envelope: StorageEnvelope = {
      version: STORAGE_VERSION,
      products
    };
    const encoded = JSON.stringify(envelope);
    localStorage.setItem(STORAGE_KEY, encoded);
    return { ok: true, error: null };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Ошибка записи в localStorage";
    return { ok: false, error: message };
  }
}

function loadCatalogFromStorage(): { products: Product[]; notice: string | null } {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === null) {
      return { products: [], notice: null };
    }

    const parsed: unknown = JSON.parse(stored);
    if (!isPlainObject(parsed)) {
      return { products: [], notice: "Неверный формат записи в localStorage" };
    }

    if (parsed.version !== STORAGE_VERSION) {
      return { products: [], notice: `Неподдерживаемая версия хранилища: ${String(parsed.version)}` };
    }

    const report = validateCatalogList(parsed.products);
    if (report.errors.length > 0) {
      return { products: [], notice: `Повреждённые данные в хранилище: ${report.errors.join("; ")}` };
    }

    return { products: report.validProducts, notice: null };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Ошибка чтения localStorage";
    return { products: [], notice: `Ошибка загрузки каталога: ${message}` };
  }
}

function resetCatalogStorage(): Product[] {
  localStorage.removeItem(STORAGE_KEY);
  return [];
}

function renderProducts(container: HTMLElement, products: Product[]): void {
  container.textContent = "";

  if (products.length === 0) {
    const placeholder = document.createElement("p");
    placeholder.textContent = "Каталог пуст";
    container.appendChild(placeholder);
    return;
  }

  const list = document.createElement("ul");

  for (const item of products) {
    const row = document.createElement("li");

    const nameNode = document.createElement("span");
    nameNode.textContent = item.name;

    const infoNode = document.createElement("span");
    const availabilityText = item.available ? "в наличии" : "нет в наличии";
    infoNode.textContent = ` — ${item.price} — ${availabilityText}`;

    row.appendChild(nameNode);
    row.appendChild(infoNode);

    if (item.category !== undefined) {
      const categoryNode = document.createElement("span");
      categoryNode.textContent = ` [${item.category}]`;
      row.appendChild(categoryNode);
    }

    list.appendChild(row);
  }

  container.appendChild(list);
}

function initCatalogApp(): void {
  const textarea = document.getElementById("json-input") as HTMLTextAreaElement;
  const importBtn = document.getElementById("import-btn") as HTMLButtonElement;
  const saveBtn = document.getElementById("save-btn") as HTMLButtonElement;
  const resetBtn = document.getElementById("reset-btn") as HTMLButtonElement;
  const statusEl = document.getElementById("status-message") as HTMLElement;
  const listContainer = document.getElementById("catalog-list") as HTMLElement;

  let currentProducts: Product[] = [];

  const loaded = loadCatalogFromStorage();
  currentProducts = loaded.products;
  statusEl.textContent = loaded.notice ?? `Загружено товаров: ${currentProducts.length}`;
  renderProducts(listContainer, currentProducts);

  importBtn.addEventListener("click", () => {
    const result = importCatalogFromText(textarea.value);

    if (result.error !== null) {
      statusEl.textContent = result.error;
      return;
    }

    currentProducts = result.products;
    statusEl.textContent = `Импортировано товаров: ${currentProducts.length}`;
    renderProducts(listContainer, currentProducts);
  });

  saveBtn.addEventListener("click", () => {
    const saved = saveCatalogToStorage(currentProducts);

    if (!saved.ok) {
      statusEl.textContent = saved.error ?? "Не удалось сохранить каталог";
      return;
    }

    statusEl.textContent = "Каталог сохранён в localStorage";
  });

  resetBtn.addEventListener("click", () => {
    currentProducts = resetCatalogStorage();
    statusEl.textContent = "Хранилище очищено, загружен пустой каталог";
    renderProducts(listContainer, currentProducts);
  });
}

const testCases: Record<string, string> = {
  validList: JSON.stringify([
    { id: 1, name: "Клавиатура", price: 4500, available: true, category: "Периферия" },
    { id: 2, name: "Мышь", price: 1800, available: false }
  ]),
  emptyArray: "[]",
  invalidJson: '{"id": 1, "name": "Товар"',
  wrongTypes: JSON.stringify([{ id: "1", name: 123, price: "1500", available: "yes" }]),
  negativePrice: JSON.stringify([{ id: 3, name: "Монитор", price: -50, available: true }]),
  duplicateId: JSON.stringify([
    { id: 1, name: "Товар А", price: 100, available: true },
    { id: 1, name: "Товар Б", price: 200, available: true }
  ])
};

console.log(testCases);
document.addEventListener("DOMContentLoaded", initCatalogApp);