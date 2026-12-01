const titles: string[] = [
  "Wireless mouse",
  "Mechanical keyboard",
  "Monitor",
  "USB-C cable",
  "Laptop stand"
];

const costs: number[] = [1500, 4500.50, 12000, 350.99, 1800];
const inStock: boolean[] = [true, false, true, true, false];
const catalog: [string, number, boolean][] = [
  ["Wireless mouse", 1500, true],
  ["Mechanical keyboard", 4500.50, false],
  ["Monitor", 12000, true],
  ["USB-C cable", 350.99, true],
  ["Laptop stand", 1800, false]
];

const availableLines: string[] = [];
let availableSum = 0;

for (const entry of catalog) {
  if (entry[2]) {
    availableLines.push(`${entry[0]} - ${entry[1]} руб.`);
    availableSum += entry[1];
  }
}

function showCatalogStats(): void {
  console.log("Список доступных товаров:");
  availableLines.forEach(line => console.log("- " + line));
  console.log(`Общая стоимость доступных товаров: ${availableSum} руб.`);
}
showCatalogStats();

function validatePrice(input: string): number | null {
  const value = Number(input);

  if (!Number.isFinite(value)) {
    console.log(`Ошибка: значение "${input}" не является корректным числом.`);
    return null;
  }

  if (value < 0) {
    console.log(`Ошибка: цена не может быть отрицательной (${value}).`);
    return null;
  }

  return value;
}

console.log("Корректная цена:", validatePrice("1250.50"));
console.log("Некорректная строка:", validatePrice("not a price"));
console.log("Отрицательная цена:", validatePrice("-500"));

function abortWithError(reason: string): never {
  throw new Error(reason);
}