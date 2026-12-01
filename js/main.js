function formatPrice(price) {
    return `${new Intl.NumberFormat('ru-RU').format(price)} руб.`;
}

function calculateDiscount(price, discountPercent) {
    return Math.round(price * discountPercent / 100);
}

function calculateFinalPrice(price, discountPercent) {
    return price - calculateDiscount(price, discountPercent);
}

function getProductStatus(product) {
    return product.isAvailable ? 'В наличии' : 'Нет в наличии';
}

function createProductSummary(product) {
    return `${product.title}: ${formatPrice(calculateFinalPrice(product.price, product.discountPercent))}. Статус: ${getProductStatus(product)}.`;
}

console.log('Объект товара:', product);
console.log('Цена:', formatPrice(product.price));
console.log('Скидка:', formatPrice(calculateDiscount(product.price, product.discountPercent)));
console.log('Итог:', formatPrice(calculateFinalPrice(product.price, product.discountPercent)));
console.log('Статус:', getProductStatus(product));
console.log(createProductSummary(product));
const messageElement = document.querySelector('.js-message');
const productOutputElement = document.querySelector('.product-output');
if (messageElement) messageElement.textContent = 'JavaScript подключён корректно.';
if (productOutputElement) productOutputElement.textContent = createProductSummary(product);
