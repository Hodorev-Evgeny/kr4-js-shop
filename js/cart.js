const CART_KEY = 'shopproject.cart';
let cart = readStorage(CART_KEY, {});
if (!cart || Array.isArray(cart) || typeof cart !== 'object') cart = {};

function cartEntries() {
    return Object.entries(cart).map(([id, quantity]) => ({ item: findProduct(id), quantity: Number(quantity) }))
        .filter(entry => entry.item && Number.isInteger(entry.quantity) && entry.quantity > 0);
}

function cartCount() {
    return cartEntries().reduce((sum, entry) => sum + entry.quantity, 0);
}

function cartTotal() {
    return cartEntries().reduce((sum, { item, quantity }) => sum + calculateFinalPrice(item.price, item.discountPercent) * quantity, 0);
}

function saveCart() {
    writeStorage(CART_KEY, cart);
    updateNavigation();
    renderCart();
}

function addToCart(id) {
    const item = findProduct(id);
    if (!item || !item.isAvailable) return;
    cart[id] = Math.min(99, (Number(cart[id]) || 0) + 1);
    saveCart();
    notify(`${item.title} добавлен в корзину.`);
}

function changeCartQuantity(id, amount) {
    if (!cart[id]) return;
    const quantity = Number(cart[id]) + amount;
    if (quantity <= 0) delete cart[id];
    else cart[id] = Math.min(99, quantity);
    saveCart();
}

function removeFromCart(id) {
    const item = findProduct(id);
    delete cart[id];
    saveCart();
    if (item) notify(`${item.title} удалён из корзины.`);
}

function renderCart() {
    const list = document.getElementById('cart-items');
    if (!list) return;
    const entries = cartEntries();
    list.replaceChildren();
    if (!entries.length) list.append(makeElement('p', 'empty-state', 'Корзина пуста. Добавьте товары из каталога.'));
    entries.forEach(({ item, quantity }) => {
        const row = makeElement('article', 'cart-row');
        const img = makeElement('img', 'cart-row__image');
        setProductImage(img, item);
        const info = makeElement('div', 'cart-row__info');
        const title = makeElement('h2', '', item.title);
        const cost = calculateFinalPrice(item.price, item.discountPercent);
        info.append(title, makeElement('p', '', `${formatPrice(cost)} × ${quantity}`));
        const controls = makeElement('div', 'cart-controls');
        const minus = actionButton('−', 'cart-minus', item.id);
        minus.setAttribute('aria-label', `Уменьшить количество: ${item.title}`);
        const plus = actionButton('+', 'cart-plus', item.id);
        plus.setAttribute('aria-label', `Увеличить количество: ${item.title}`);
        plus.disabled = quantity >= 99;
        const count = makeElement('span', 'cart-quantity', String(quantity));
        controls.append(minus, count, plus, actionButton('Удалить', 'cart-remove', item.id));
        row.append(img, info, controls, makeElement('strong', 'cart-row__sum', formatPrice(cost * quantity)));
        list.append(row);
    });
    document.getElementById('cart-total').textContent = formatPrice(cartTotal());
    document.getElementById('cart-count').textContent = String(cartCount());
    const checkout = document.getElementById('cart-checkout');
    checkout.hidden = !entries.length;
    document.getElementById('cart-clear').disabled = !entries.length;
}
