interface Product {
  readonly id: number;
  name: string;
  price: number;
  stock: number;
  category?: string;
}

interface ProductCatalogContract {
  getAll(): Product[];
  getById(id: number): Product | undefined;
  add(product: Product): boolean;
  updatePrice(id: number, price: number): boolean;
  remove(id: number): boolean;
}

interface CatalogLogger {
  log(message: string): void;
}

class ConsoleCatalogLogger implements CatalogLogger {
  log(message: string): void {
    console.log(message);
  }
}

class ProductCatalog implements ProductCatalogContract {
  private items: Product[];
  private logger: CatalogLogger;

  constructor(
    initialProducts: Product[] = [],
    logger: CatalogLogger = new ConsoleCatalogLogger()
  ) {
    this.logger = logger;
    this.items = [];

    for (const item of initialProducts) {
      const alreadyThere = this.items.some((existing) => existing.id === item.id);
      if (ProductCatalog.isValidProduct(item) && !alreadyThere) {
        this.items.push({ ...item });
      }
    }
  }

  static isValidPrice(price: number): boolean {
    if (!Number.isFinite(price)) {
      return false;
    }
    return price >= 0;
  }

  private static isValidProduct(product: Product): boolean {
    if (typeof product.name !== "string" || product.name.trim().length === 0) {
      return false;
    }
    if (!ProductCatalog.isValidPrice(product.price)) {
      return false;
    }
    if (!Number.isInteger(product.stock) || product.stock < 0) {
      return false;
    }
    return true;
  }

  private indexOf(id: number): number {
    for (let i = 0; i < this.items.length; i++) {
      if (this.items[i].id === id) {
        return i;
      }
    }
    return -1;
  }

  getAll(): Product[] {
    const copies: Product[] = [];
    for (const item of this.items) {
      copies.push({ ...item });
    }
    return copies;
  }

  getById(id: number): Product | undefined {
    const position = this.indexOf(id);
    if (position === -1) {
      return undefined;
    }
    return { ...this.items[position] };
  }

  add(product: Product): boolean {
    if (!ProductCatalog.isValidProduct(product)) {
      this.logger.log(`Отклонён некорректный товар id=${product.id}`);
      return false;
    }

    if (this.indexOf(product.id) !== -1) {
      this.logger.log(`Товар с id=${product.id} уже существует`);
      return false;
    }

    this.items.push({ ...product });
    this.logger.log(`Добавлен товар: ${product.name} (id=${product.id})`);
    return true;
  }

  updatePrice(id: number, price: number): boolean {
    if (!ProductCatalog.isValidPrice(price)) {
      this.logger.log(`Некорректная цена (${price}) для id=${id}`);
      return false;
    }

    const position = this.indexOf(id);
    if (position === -1) {
      this.logger.log(`Товар с id=${id} не найден для обновления цены`);
      return false;
    }

    this.items[position].price = price;
    this.logger.log(`Обновлена цена товара id=${id}: ${price}`);
    return true;
  }

  remove(id: number): boolean {
    const position = this.indexOf(id);
    if (position === -1) {
      this.logger.log(`Товар с id=${id} не найден для удаления`);
      return false;
    }

    this.items.splice(position, 1);
    this.logger.log(`Удалён товар id=${id}`);
    return true;
  }

  getDisplayPrice(id: number): number | undefined {
    const position = this.indexOf(id);
    if (position === -1) {
      return undefined;
    }
    return this.items[position].price;
  }
}

class DiscountedProductCatalog extends ProductCatalog {
  private readonly discountPercent: number;

  constructor(
    initialProducts: Product[] = [],
    discountPercent: number,
    logger: CatalogLogger = new ConsoleCatalogLogger()
  ) {
    super(initialProducts, logger);

    const valid =
      Number.isFinite(discountPercent) && discountPercent >= 0 && discountPercent <= 100;
    this.discountPercent = valid ? discountPercent : 0;
  }

  override getDisplayPrice(id: number): number | undefined {
    const basePrice = super.getDisplayPrice(id);
    if (basePrice === undefined) {
      return undefined;
    }
    const discountPart = (basePrice * this.discountPercent) / 100;
    return basePrice - discountPart;
  }
}

abstract class CatalogExporter {
  constructor(protected readonly catalog: ProductCatalog) {}

  abstract export(): string;
}

class JsonCatalogExporter extends CatalogExporter {
  override export(): string {
    return JSON.stringify(this.catalog.getAll(), null, 2);
  }
}

const initialItems: Product[] = [
  { id: 1, name: "Клавиатура", price: 4500, stock: 10, category: "Периферия" },
  { id: 2, name: "Мышь", price: 1500, stock: 25 }
];

const catalog = new ProductCatalog(initialItems);
console.log(catalog.add({ id: 3, name: "Монитор", price: 18000, stock: 5 }));
console.log(catalog.add({ id: 1, name: "Дубликат", price: 3000, stock: 2 }));
console.log(catalog.getById(2));
console.log(catalog.getById(999));
console.log(catalog.updatePrice(2, 1750));
console.log(catalog.updatePrice(2, -10));
console.log(catalog.updatePrice(2, Number.NaN));
console.log(catalog.updatePrice(999, 500));
console.log(catalog.remove(3));
console.log(catalog.getAll());

const discounted = new DiscountedProductCatalog(catalog.getAll(), 15);
console.log(discounted.getDisplayPrice(1));
console.log(discounted.getDisplayPrice(999));

const exporter = new JsonCatalogExporter(catalog);
console.log(exporter.export());