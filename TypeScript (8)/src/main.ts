interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  quantity: number;
  featured: boolean;
}

function nameIsValid(value: string): boolean {
  return value.trim().length !== 0;
}

function priceIsValid(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}

function quantityIsValid(value: number): boolean {
  return Number.isInteger(value) && value > 0;
}

function computeTotalCost(items: Product[]): number {
  let total = 0;
  for (const item of items) {
    total += item.price * item.quantity;
  }
  return total;
}

function initCatalogFormApp(): void {
  const form = document.querySelector<HTMLFormElement>("#product-form");
  const nameInput = document.querySelector<HTMLInputElement>("#product-name");
  const categorySelect = document.querySelector<HTMLSelectElement>("#product-category");
  const priceInput = document.querySelector<HTMLInputElement>("#product-price");
  const quantityInput = document.querySelector<HTMLInputElement>("#product-quantity");
  const featuredCheckbox = document.querySelector<HTMLInputElement>("#product-featured");
  const submitBtn = document.querySelector<HTMLButtonElement>("#submit-btn");
  const filterSelect = document.querySelector<HTMLSelectElement>("#category-filter");
  const countEl = document.querySelector<HTMLElement>("#items-count");
  const totalEl = document.querySelector<HTMLElement>("#total-cost");
  const listEl = document.querySelector<HTMLUListElement>("#product-list");

  if (
    !form ||
    !nameInput ||
    !categorySelect ||
    !priceInput ||
    !quantityInput ||
    !featuredCheckbox ||
    !submitBtn ||
    !filterSelect ||
    !countEl ||
    !totalEl ||
    !listEl
  ) {
    return;
  }

  let catalog: Product[] = [];
  let idCounter = 1;
  let editTargetId: number | null = null;
  let activeCategory = "ALL";

  function refreshSubmitState(): void {
    if (!nameInput || !priceInput || !quantityInput || !submitBtn) {
      return;
    }
    const nameOk = nameIsValid(nameInput.value);
    const priceOk = priceIsValid(priceInput.valueAsNumber);
    const quantityOk = quantityIsValid(quantityInput.valueAsNumber);
    submitBtn.disabled = !(nameOk && priceOk && quantityOk);
  }

  function drawList(): void {
    if (!countEl || !totalEl || !listEl) {
      return;
    }

    const visible: Product[] =
      activeCategory === "ALL"
        ? catalog
        : catalog.filter((entry) => entry.category === activeCategory);

    listEl.textContent = "";

    for (const entry of visible) {
      const row = document.createElement("li");
      row.dataset.productId = String(entry.id);

      const labelNode = document.createElement("span");
      labelNode.textContent = entry.name;

      const detailsNode = document.createElement("span");
      detailsNode.textContent = ` (${entry.category}) — ${entry.price} x ${entry.quantity} = ${entry.price * entry.quantity}`;

      row.appendChild(labelNode);
      row.appendChild(detailsNode);

      if (entry.featured) {
        const mark = document.createElement("span");
        mark.textContent = " [Рекомендуемый]";
        row.appendChild(mark);
      }

      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.dataset.action = "edit";
      editButton.textContent = "Редактировать";

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.dataset.action = "delete";
      deleteButton.textContent = "Удалить";

      row.appendChild(editButton);
      row.appendChild(deleteButton);
      listEl.appendChild(row);
    }

    let totalUnits = 0;
    for (const entry of catalog) {
      totalUnits += entry.quantity;
    }
    countEl.textContent = `Товаров: ${totalUnits}`;
    totalEl.textContent = `Общая стоимость: ${computeTotalCost(catalog)}`;
  }

  function beginEdit(productId: number): void {
    if (!nameInput || !categorySelect || !priceInput || !quantityInput || !featuredCheckbox || !submitBtn) {
      return;
    }
    
    let found: Product | undefined;
    for (const entry of catalog) {
      if (entry.id === productId) {
        found = entry;
        break;
      }
    }
    if (!found) {
      return;
    }
    editTargetId = found.id;
    nameInput.value = found.name;
    categorySelect.value = found.category;
    priceInput.value = String(found.price);
    quantityInput.value = String(found.quantity);
    featuredCheckbox.checked = found.featured;
    submitBtn.textContent = "Сохранить";
    refreshSubmitState();
  }

  function dropProduct(productId: number): void {
    const remaining: Product[] = [];
    for (const entry of catalog) {
      if (entry.id !== productId) {
        remaining.push(entry);
      }
    }
    catalog = remaining;

    if (editTargetId === productId) {
      editTargetId = null;
      if (submitBtn) {
        submitBtn.textContent = "Добавить";
      }
    }
    drawList();
  }

  nameInput.addEventListener("input", refreshSubmitState);
  priceInput.addEventListener("input", refreshSubmitState);
  quantityInput.addEventListener("input", refreshSubmitState);

  filterSelect.addEventListener("change", () => {
    if (!filterSelect) {
      return;
    }
    activeCategory = filterSelect.value;
    drawList();
  });

  listEl.addEventListener("click", (event: MouseEvent) => {
    if (!(event.target instanceof Element)) {
      return;
    }
    const actionBtn = event.target.closest<HTMLButtonElement>("button[data-action]");
    if (actionBtn === null) {
      return;
    }
    const itemEl = actionBtn.closest<HTMLLIElement>("li[data-product-id]");
    if (itemEl === null || itemEl.dataset.productId === undefined) {
      return;
    }
    const id = Number(itemEl.dataset.productId);
    if (!Number.isInteger(id) || id <= 0) {
      return;
    }
    if (actionBtn.dataset.action === "delete") {
      dropProduct(id);
    } else if (actionBtn.dataset.action === "edit") {
      beginEdit(id);
    }
  });

  form.addEventListener("submit", (event: SubmitEvent) => {
    event.preventDefault();

    if (!nameInput || !categorySelect || !priceInput || !quantityInput || !featuredCheckbox || !submitBtn || !form) {
      return;
    }

    const typedName = nameInput.value;
    const chosenCategory = categorySelect.value;
    const enteredPrice = priceInput.valueAsNumber;
    const enteredQuantity = quantityInput.valueAsNumber;
    const isFeatured = featuredCheckbox.checked;

    if (!nameIsValid(typedName) || !priceIsValid(enteredPrice) || !quantityIsValid(enteredQuantity)) {
      return;
    }

    const trimmedName = typedName.trim();

    if (editTargetId !== null) {
      for (let i = 0; i < catalog.length; i++) {
        if (catalog[i].id === editTargetId) {
          catalog[i] = {
            id: catalog[i].id,
            name: trimmedName,
            category: chosenCategory,
            price: enteredPrice,
            quantity: enteredQuantity,
            featured: isFeatured
          };
          break;
        }
      }
      editTargetId = null;
      submitBtn.textContent = "Добавить";
    } else {
      const freshProduct: Product = {
        id: idCounter,
        name: trimmedName,
        category: chosenCategory,
        price: enteredPrice,
        quantity: enteredQuantity,
        featured: isFeatured
      };
      idCounter += 1;
      catalog.push(freshProduct);
    }

    form.reset();
    refreshSubmitState();
    drawList();
  });

  refreshSubmitState();
  drawList();
}

document.addEventListener("DOMContentLoaded", initCatalogFormApp);