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

let notificationTimer;
function notify(message) {
    const status = document.getElementById('shop-status');
    if (!status) return;
    status.textContent = message;
    status.classList.add('shop-status--visible');
    clearTimeout(notificationTimer);
    notificationTimer = setTimeout(() => { status.classList.remove('shop-status--visible'); status.textContent = ''; }, 4500);
}

function updateNavigation() {
    document.querySelectorAll('[data-count="cart"]').forEach(node => node.textContent = cartCount());
    document.querySelectorAll('[data-count="favorites"]').forEach(node => node.textContent = favorites.filter(findProduct).length);
    document.querySelectorAll('[data-count="compare"]').forEach(node => node.textContent = compared.filter(findProduct).length);
}

function refreshToggleButtons() {
    document.querySelectorAll('[data-action="favorite"], [data-action="compare"]').forEach(button => {
        const id = Number(button.dataset.id);
        const item = findProduct(id);
        const isFavorite = button.dataset.action === 'favorite';
        const active = (isFavorite ? favorites : compared).includes(id);
        button.setAttribute('aria-pressed', String(active));
        button.textContent = button.dataset.removeLabel ? 'Убрать' : isFavorite ? (active ? 'В избранном' : 'В избранное') : (active ? 'В сравнении' : 'Сравнить');
        if (item) button.setAttribute('aria-label', `${button.textContent}: ${item.title}`);
    });
}

function handleAction(event) {
    const button = event.target.closest('button[data-action]');
    if (!button || button.disabled) return;
    const id = Number(button.dataset.id);
    switch (button.dataset.action) {
        case 'order': openOrderDialog(id, button); break;
        case 'add-cart': addToCart(id); break;
        case 'cart-plus': changeCartQuantity(id, 1); break;
        case 'cart-minus': changeCartQuantity(id, -1); break;
        case 'cart-remove': removeFromCart(id); break;
        case 'cart-clear': cart = {}; saveCart(); notify('Корзина очищена.'); break;
        case 'favorite': toggleFavorite(id); break;
        case 'compare': toggleCompare(id); break;
        case 'page': currentPage = id; renderCatalog(); break;
        case 'theme': toggleTheme(); break;
    }
}

async function init() {
    await loadProducts();
    applyTheme();
    updateNavigation();
    initModal();
    initValidation();
    setupOrderPage();
    initCatalog();
    renderCards(document.getElementById('popular-grid'), products.filter(item => item.popular), 'Нет популярных товаров.');
    renderProductDetails();
    renderCart();
    renderFavorites();
    renderComparison();
    refreshToggleButtons();
    document.addEventListener('click', handleAction);
    const message = document.querySelector('.js-message');
    const output = document.querySelector('.product-output');
    if (message) message.textContent = 'JavaScript подключён корректно.';
    if (output && products[0]) output.textContent = createProductSummary(products[0]);
    console.log('Каталог загружен:', products);
    if (products[0]) console.log(createProductSummary(products[0]));
}
init();
