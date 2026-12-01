const PAGE_SIZE = 3;
let currentPage = 1;

function createProductCard(item) {
    const card = makeElement('article', 'product-card');
    const image = makeElement('img', 'product-card__image');
    setProductImage(image, item);
    const body = makeElement('div', 'product-card__body');
    const title = makeElement('h3', 'product-card__title', item.title);
    const category = makeElement('p', 'product-category', item.categoryName);
    const description = makeElement('p', 'product-card__description', item.description);
    const price = makeElement('p', 'product-card__price', formatPrice(calculateFinalPrice(item.price, item.discountPercent)));
    if (item.discountPercent) {
        price.append(' ', makeElement('s', 'old-price', formatPrice(item.price)));
    }
    const availability = makeElement('p', 'product-stock', getProductStatus(item));
    const actions = makeElement('div', 'product-card__actions');
    const link = makeElement('a', 'button button--secondary', 'Подробнее');
    link.href = `product.html?id=${item.id}`;
    link.setAttribute('aria-label', `Подробнее: ${item.title}`);
    const order = actionButton('Заказать', 'order', item.id, true);
    order.setAttribute('aria-label', `Заказать: ${item.title}`);
    const cartButton = actionButton('В корзину', 'add-cart', item.id, true);
    cartButton.setAttribute('aria-label', `В корзину: ${item.title}`);
    order.disabled = cartButton.disabled = !item.isAvailable;
    const favorite = actionButton('В избранное', 'favorite', item.id);
    const compare = actionButton('Сравнить', 'compare', item.id);
    actions.append(link, order, cartButton, favorite, compare);
    body.append(title, category, description, price, availability, actions);
    card.append(image, body);
    return card;
}

function renderCards(container, items, emptyMessage) {
    if (!container) return;
    container.replaceChildren();
    if (!items.length) {
        container.append(makeElement('p', 'empty-state', emptyMessage));
    } else {
        items.forEach(item => container.append(createProductCard(item)));
    }
    refreshToggleButtons();
}

function getFilteredProducts() {
    const search = document.getElementById('catalog-search').value.trim().toLocaleLowerCase('ru');
    const category = document.getElementById('catalog-category').value;
    const minInput = document.getElementById('price-from');
    const maxInput = document.getElementById('price-to');
    const sort = document.getElementById('catalog-sort').value;
    const min = minInput.value === '' ? 0 : Number(minInput.value);
    const max = maxInput.value === '' ? Infinity : Number(maxInput.value);
    const priceError = document.getElementById('filter-error');
    if (min < 0 || max < 0 || min > max) {
        priceError.textContent = 'Укажите корректный диапазон цен: от меньшей к большей.';
        return [];
    }
    priceError.textContent = '';
    const items = products.filter(item => {
        const price = calculateFinalPrice(item.price, item.discountPercent);
        const categoryMatches = category === 'all' || item.category === category || (category === 'popular' && item.popular) || (category === 'new' && item.isNew);
        return categoryMatches && item.title.toLocaleLowerCase('ru').includes(search) && price >= min && price <= max;
    });
    const finalPrice = item => calculateFinalPrice(item.price, item.discountPercent);
    if (sort === 'price-asc') items.sort((a, b) => finalPrice(a) - finalPrice(b));
    if (sort === 'price-desc') items.sort((a, b) => finalPrice(b) - finalPrice(a));
    if (sort === 'name') items.sort((a, b) => a.title.localeCompare(b.title, 'ru'));
    return items;
}

function renderCatalog() {
    const grid = document.getElementById('catalog-grid');
    if (!grid) return;
    const items = getFilteredProducts();
    const pageCount = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
    currentPage = Math.min(Math.max(1, currentPage), pageCount);
    const start = (currentPage - 1) * PAGE_SIZE;
    renderCards(grid, items.slice(start, start + PAGE_SIZE), 'Товары не найдены. Измените условия поиска.');
    document.getElementById('catalog-count').textContent = `Найдено: ${items.length}`;
    const pagination = document.getElementById('pagination');
    pagination.replaceChildren();
    if (pageCount > 1) {
        const previous = actionButton('Назад', 'page', currentPage - 1);
        previous.disabled = currentPage === 1;
        pagination.append(previous);
        for (let page = 1; page <= pageCount; page++) {
            const button = actionButton(String(page), 'page', page, page === currentPage);
            button.setAttribute('aria-label', `Страница ${page}`);
            if (page === currentPage) button.setAttribute('aria-current', 'page');
            pagination.append(button);
        }
        const next = actionButton('Далее', 'page', currentPage + 1);
        next.disabled = currentPage === pageCount;
        pagination.append(next);
    }
}

function initCatalog() {
    const form = document.getElementById('catalog-filters-form');
    if (!form) return;
    const select = document.getElementById('catalog-category');
    const categories = new Map(products.map(item => [item.category, item.categoryName]));
    categories.forEach((name, value) => {
        const option = makeElement('option', '', name);
        option.value = value;
        select.append(option);
    });
    const update = () => { currentPage = 1; renderCatalog(); };
    form.addEventListener('submit', event => { event.preventDefault(); update(); });
    form.addEventListener('input', update);
    form.addEventListener('change', update);
    form.addEventListener('reset', () => setTimeout(update, 0));
    renderCatalog();
}

function renderProductDetails() {
    const detail = document.querySelector('.product-detail');
    if (!detail) return;
    const id = new URLSearchParams(location.search).get('id');
    const item = id ? findProduct(id) : products[0];
    if (!item) {
        detail.replaceChildren(makeElement('h1', '', 'Товар не найден'));
        const link = makeElement('a', 'button button--primary', 'Перейти в каталог');
        link.href = 'catalog.html';
        detail.append(link);
        document.querySelectorAll('main > .section').forEach(section => section.hidden = true);
        return;
    }
    document.title = `${item.title} — ShopProject`;
    detail.querySelector('.product-detail__title').textContent = item.title;
    detail.querySelector('.product-detail__eyebrow').textContent = item.categoryName;
    detail.querySelector('.product-detail__description').textContent = item.description;
    detail.querySelector('.product-detail__badge').textContent = item.popular ? 'Хит' : 'Новинка';
    detail.querySelector('.product-detail__price').textContent = formatPrice(calculateFinalPrice(item.price, item.discountPercent));
    setProductImage(detail.querySelector('.product-detail__image'), item, true);
    const features = detail.querySelector('.product-detail__features');
    features.replaceChildren(...[`Категория: ${item.categoryName}`, getProductStatus(item), `Рейтинг: ${item.rating} из 5`].map(text => makeElement('li', '', text)));
    const actions = detail.querySelector('.product-detail__actions');
    const link = actions.querySelector('a[href="order.html"]');
    link.href = `order.html?id=${item.id}`;
    const cartButton = actionButton('В корзину', 'add-cart', item.id, true);
    cartButton.disabled = !item.isAvailable;
    actions.append(cartButton, actionButton('В избранное', 'favorite', item.id), actionButton('Сравнить', 'compare', item.id));
    const table = document.querySelector('.product-table');
    table.caption.textContent = `Характеристики: ${item.title}`;
    const rows = [['Категория', item.categoryName], ['Артикул', `SP-${String(item.id).padStart(3, '0')}`], ['Цена', formatPrice(calculateFinalPrice(item.price, item.discountPercent))], ['Наличие', getProductStatus(item)], ['Рейтинг', `${item.rating} / 5`], ['Гарантия', '12 месяцев'], ['Доставка', '1–3 учебных дня']];
    const tbody = table.tBodies[0];
    tbody.replaceChildren();
    rows.forEach(([label, value]) => {
        const row = makeElement('tr');
        const heading = makeElement('th', '', label);
        heading.scope = 'row';
        row.append(heading, makeElement('td', '', value));
        tbody.append(row);
    });
    refreshToggleButtons();
}
