const DEFAULT_PRODUCTS = [
  {
    "id": 1,
    "title": "Беспроводные наушники",
    "category": "audio",
    "categoryName": "Аудио",
    "price": 1000,
    "discountPercent": 10,
    "rating": 4.8,
    "isAvailable": true,
    "description": "Беспроводные наушники для музыки, учёбы и повседневного использования.",
    "image": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
    "popular": true,
    "isNew": false
  },
  {
    "id": 2,
    "title": "Механическая клавиатура",
    "category": "peripherals",
    "categoryName": "Периферия",
    "price": 1500,
    "discountPercent": 0,
    "rating": 4.7,
    "isAvailable": true,
    "description": "Механическая клавиатура для работы, учёбы и игр.",
    "image": "https://images.unsplash.com/photo-1634306625640-04ac053e544b?auto=format&fit=crop&w=900&q=80",
    "popular": true,
    "isNew": false
  },
  {
    "id": 3,
    "title": "Умные часы",
    "category": "wearables",
    "categoryName": "Носимые устройства",
    "price": 2000,
    "discountPercent": 0,
    "rating": 4.6,
    "isAvailable": true,
    "description": "Умные часы для уведомлений и контроля активности.",
    "image": "https://images.unsplash.com/photo-1523275335684-37898b6baf30e?auto=format&fit=crop&w=900&q=80",
    "popular": true,
    "isNew": false
  },
  {
    "id": 4,
    "title": "Цифровая камера",
    "category": "cameras",
    "categoryName": "Камеры",
    "price": 2500,
    "discountPercent": 0,
    "rating": 4.5,
    "isAvailable": true,
    "description": "Компактная цифровая камера для фото и видеосъёмки.",
    "image": "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=900&q=80",
    "popular": false,
    "isNew": true
  },
  {
    "id": 5,
    "title": "Ноутбук",
    "category": "computers",
    "categoryName": "Компьютеры",
    "price": 3000,
    "discountPercent": 0,
    "rating": 4.9,
    "isAvailable": true,
    "description": "Универсальный ноутбук для учёбы, работы и мультимедиа.",
    "image": "https://images.unsplash.com/photo-1629131726692-1accd0c53ce0?auto=format&fit=crop&w=900&q=80",
    "popular": false,
    "isNew": true
  },
  {
    "id": 6,
    "title": "Компьютерная мышь",
    "category": "peripherals",
    "categoryName": "Периферия",
    "price": 3500,
    "discountPercent": 0,
    "rating": 4.7,
    "isAvailable": true,
    "description": "Удобная компьютерная мышь для повседневной работы и учёбы.",
    "image": "https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=900&q=80",
    "popular": false,
    "isNew": true
  }
];

let products = DEFAULT_PRODUCTS;

async function loadProducts() {
    try {
        const response = await fetch('data/products.json');
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        if (!Array.isArray(data) || !data.length) throw new Error('Пустой каталог');
        products = data;
    } catch (error) {
        console.warn('Используется резервный массив товаров:', error.message);
    }
}

function findProduct(id) {
    return products.find(item => item.id === Number(id));
}

function readStorage(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
    } catch {
        return fallback;
    }
}

function writeStorage(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch (error) { console.warn('localStorage недоступен:', error.message); }
}

function makeElement(tag, className = '', text = '') {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== '') node.textContent = text;
    return node;
}

function actionButton(text, action, id, primary = false) {
    const button = makeElement('button', `button button--${primary ? 'primary' : 'secondary'}`, text);
    button.type = 'button';
    button.dataset.action = action;
    if (id !== undefined) button.dataset.id = id;
    return button;
}

function setProductImage(image, product, detail = false) {
    image.src = product.image;
    image.alt = product.title;
    image.width = 900;
    image.height = 700;
    image.loading = detail ? 'eager' : 'lazy';
    image.decoding = 'async';
    image.srcset = [360, 640, 900].map(width => `${product.image.replace(/([?&]w=)\d+/, `$1${width}`)} ${width}w`).join(', ');
    image.sizes = detail ? '(min-width: 768px) 380px, calc(100vw - 32px)' : '(min-width: 1440px) 350px, (min-width: 768px) 33vw, (min-width: 560px) 50vw, calc(100vw - 32px)';
}
