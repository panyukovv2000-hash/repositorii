type ProductId = number;

interface SupplierContact {
  email?: string;
  phone?: string;
}

interface Supplier {
  name: string;
  country: string;
  contact?: SupplierContact;
}

interface Product {
  readonly id: ProductId;
  name: string;
  category: string;
  price: number;
  isAvailable: boolean;
  tags: string[];
  supplier: Supplier;
  description?: string;
}

const catalog: Product[] = [
  {
    id: 1,
    name: "Беспроводная мышь",
    category: "Аксессуары",
    price: 1500,
    isAvailable: true,
    tags: ["беспроводная", "офис"],
    supplier: {
      name: "ВводПро",
      country: "Германия",
      contact: {
        email: "sales@inputpro.de",
        phone: "+49 123 456"
      }
    },
    description: "Компактная беспроводная мышь для ежедневного использования"
  },
  {
    id: 2,
    name: "Механическая клавиатура",
    category: "Аксессуары",
    price: 4500.5,
    isAvailable: false,
    tags: ["механическая", "игровая"],
    supplier: {
      name: "КейТех",
      country: "Польша",
      contact: {
        email: "info@keytech.pl"
      }
    }
  },
  {
    id: 3,
    name: "Монитор 27\"",
    category: "Мониторы",
    price: 12000,
    isAvailable: true,
    tags: ["4K", "IPS"],
    supplier: {
      name: "ВьюТех",
      country: "Польша",
      contact: {
        phone: "+48 987 654"
      }
    },
    description: "Монитор с высоким разрешением и матрицей IPS"
  },
  {
    id: 4,
    name: "Кабель USB-C",
    category: "Кабели",
    price: 350.99,
    isAvailable: true,
    tags: ["type-c", "быстрая-зарядка"],
    supplier: {
      name: "КабельМастер",
      country: "Китай"
    }
  },
  {
    id: 5,
    name: "Подставка для ноутбука",
    category: "Аксессуары",
    price: 1800,
    isAvailable: false,
    tags: ["алюминий", "портативная"],
    supplier: {
      name: "ДескПро",
      country: "США",
      contact: {
        email: "support@deskpro.com"
      }
    }
  },
  {
    id: 6,
    name: "Внешний SSD 1ТБ",
    category: "Накопители",
    price: 7500,
    isAvailable: true,
    tags: ["ssd", "usb-3.2"],
    supplier: {
      name: "ДатаСтор",
      country: "Южная Корея",
      contact: {
        email: "contact@datastore.kr",
        phone: "+82 10 1234 5678"
      }
    },
    description: "Портативный SSD с высокой скоростью чтения"
  }
];

console.log("Доступные товары:", catalog.filter(item => item.isAvailable));

console.log("Названия товаров:", catalog.map(item => item.name));

const targetProduct = catalog.find(item => item.id === 3);
if (targetProduct) {
  console.log("Найден товар:", targetProduct.name);
} else {
  console.log("Товар не найден");
}

const absentProduct = catalog.find(item => item.id === 99);
if (absentProduct) {
  console.log("Найден товар:", absentProduct.name);
} else {
  console.log("Товар с id 99 не найден");
}

for (const item of catalog) {
  if (item.description) {
    console.log(`Описание товара "${item.name}": ${item.description}`);
  }
}

for (const item of catalog) {
  const contacts = item.supplier.contact;

  if (!contacts) {
    console.log(`У поставщика товара "${item.name}" нет контактных данных`);
    continue;
  }

  if (contacts.email) {
    console.log(`Email поставщика для "${item.name}": ${contacts.email}`);
  }
  if (contacts.phone) {
    console.log(`Телефон поставщика для "${item.name}": ${contacts.phone}`);
  }
}

interface DigitalProduct extends Product {
  downloadUrl: string;
  fileSizeMb: number;
}

const guideBook: DigitalProduct = {
  id: 7,
  name: "Руководство по TypeScript",
  category: "Книги",
  price: 990,
  isAvailable: true,
  tags: ["typescript", "цифровой"],
  supplier: {
    name: "ЕдуБукс",
    country: "Великобритания"
  },
  downloadUrl: "/files/guide.pdf",
  fileSizeMb: 12
};

console.log("Цифровой товар:", guideBook);

const gamingMouse = {
  id: 100,
  name: "Игровая мышь",
  category: "Аксессуары",
  price: 2500,
  isAvailable: true,
  tags: ["игровая"],
  supplier: {
    name: "ГеймТех",
    country: "Япония"
  },
  extraProperty: "тест"
};

const productWithNarrowType: Product = gamingMouse;
console.log("Присвоение через переменную прошло успешно:", productWithNarrowType.name);

interface Service {
  id: number;
  name: string;
  price: number;
  supplier: Supplier;
}

const laptopRepair: Service = {
  id: 200,
  name: "Ремонт ноутбука",
  price: 5000,
  supplier: {
    name: "ФиксИт",
    country: "Польша",
    contact: {
      phone: "+48 111 222"
    }
  }
};

console.log("Услуга с тем же типом поставщика:", laptopRepair);