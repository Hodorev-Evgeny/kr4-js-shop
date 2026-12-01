const COMPARE_KEY = 'shopproject.compare';
const COMPARE_LIMIT = 3;
let compared = readStorage(COMPARE_KEY, []);
if (!Array.isArray(compared)) compared = [];
compared = compared.map(Number);

function toggleCompare(id) {
    id = Number(id);
    const item = findProduct(id);
    if (!item) return;
    if (compared.includes(id)) {
        compared = compared.filter(value => value !== id);
        notify(`${item.title} удалён из сравнения.`);
    } else {
        if (compared.length >= COMPARE_LIMIT) {
            notify('Можно сравнить не больше трёх товаров.');
            return;
        }
        compared.push(id);
        notify(`${item.title} добавлен к сравнению.`);
    }
    writeStorage(COMPARE_KEY, compared);
    updateNavigation();
    renderComparison();
    refreshToggleButtons();
}

function renderComparison() {
    const root = document.getElementById('compare-table');
    if (!root) return;
    const items = compared.map(findProduct).filter(Boolean);
    root.replaceChildren();
    if (!items.length) {
        root.append(makeElement('p', 'empty-state', 'Выберите до трёх товаров в каталоге для сравнения.'));
        return;
    }
    const table = makeElement('table', 'product-table compare-table');
    table.append(makeElement('caption', '', 'Сравнение выбранных товаров'));
    const head = makeElement('thead');
    const headingRow = makeElement('tr');
    const first = makeElement('th', '', 'Характеристика'); first.scope = 'col'; headingRow.append(first);
    items.forEach(item => { const th = makeElement('th', '', item.title); th.scope = 'col'; headingRow.append(th); });
    head.append(headingRow);
    const body = makeElement('tbody');
    const fields = [
        ['Цена', item => formatPrice(calculateFinalPrice(item.price, item.discountPercent))],
        ['Категория', item => item.categoryName],
        ['Рейтинг', item => `${item.rating} / 5`],
        ['Наличие', getProductStatus],
        ['Описание', item => item.description]
    ];
    fields.forEach(([label, getValue]) => {
        const row = makeElement('tr'); const th = makeElement('th', '', label); th.scope = 'row'; row.append(th);
        items.forEach(item => row.append(makeElement('td', '', getValue(item)))); body.append(row);
    });
    const actions = makeElement('tr'); const th = makeElement('th', '', 'Действия'); th.scope = 'row'; actions.append(th);
    items.forEach(item => { const td = makeElement('td'); const button = actionButton('Убрать', 'compare', item.id); button.dataset.removeLabel = 'true'; td.append(button); actions.append(td); }); body.append(actions);
    table.append(head, body); root.append(table);
}
