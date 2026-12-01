const itemTitle: string = "Wireless mouse";
const pricePerItem: number = 2500;
const itemsCount: number = 3;
const discountRate: number = 10;

function getValidationError(
  price: number,
  count: number,
  discount: number
): string | null {
  if (price < 0) {
    return "Цена не может быть отрицательной";
  }
  if (count < 1) {
    return "Количество должно быть не меньше единицы";
  }
  if (discount < 0 || discount > 100) {
    return "Скидка должна быть от 0 до 100 процентов";
  }
  return null;
}

const errorMessage = getValidationError(pricePerItem, itemsCount, discountRate);

if (errorMessage !== null) {
  console.log(errorMessage);
} else {
  const subtotal: number = pricePerItem * itemsCount;
  const discountAmount: number = (subtotal * discountRate) / 100;
  const finalPrice: number = subtotal - discountAmount;

  const message =
    `${itemTitle}: ${itemsCount} шт. по ${pricePerItem} руб. ` +
    `Итого: ${subtotal} руб. ` +
    `Со скидкой ${discountRate}%: ${finalPrice} руб.`;

  const resultElement = document.querySelector("#result");
  if (resultElement) {
    resultElement.textContent = message;
  }

  console.log(message);
}