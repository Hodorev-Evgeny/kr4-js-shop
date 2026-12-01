function clearFieldError(field) {
    field.removeAttribute('aria-invalid');
    const error = field.closest('.order-form__field')?.querySelector('.field-error');
    if (error) { error.textContent = ''; error.hidden = true; }
}

function clearErrors(form) {
    Array.from(form.elements).forEach(clearFieldError);
}

function validationMessage(field) {
    if (!field.willValidate) return '';
    if (field.required && ((field.type === 'checkbox' && !field.checked) || (field.type !== 'checkbox' && !field.value.trim()))) return 'Заполните обязательное поле.';
    if (field.minLength > 0 && field.value && field.value.trim().length < field.minLength) return `Минимум ${field.minLength} символа(ов).`;
    if (field.validity.typeMismatch) return 'Введите корректный E-mail.';
    if (field.type === 'tel' && field.value && !/^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/.test(field.value)) return 'Введите телефон в формате +7 (900) 000-00-00.';
    if (!field.validity.valid) return field.validationMessage || 'Проверьте значение поля.';
    return '';
}

function showFieldError(field, message) {
    const wrapper = field.closest('.order-form__field');
    if (!wrapper) return;
    let error = wrapper.querySelector('.field-error');
    if (!error) {
        error = makeElement('p', 'field-error');
        error.id = `${field.id || field.name || 'field'}-error`;
        wrapper.append(error);
    }
    error.textContent = message;
    error.hidden = false;
    field.setAttribute('aria-invalid', 'true');
    const describedBy = new Set((field.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
    describedBy.add(error.id);
    field.setAttribute('aria-describedby', [...describedBy].join(' '));
}

function setupOrderPage() {
    const select = document.getElementById('page-order-product');
    if (!select) return;
    select.replaceChildren();
    const placeholder = makeElement('option', '', 'Выберите товар'); placeholder.value = ''; select.append(placeholder);
    products.forEach(item => {
        const option = makeElement('option', '', `${item.title} — ${formatPrice(calculateFinalPrice(item.price, item.discountPercent))}`);
        option.value = String(item.id); option.disabled = !item.isAvailable; select.append(option);
    });
    const cartOption = makeElement('option', '', `Товары из корзины — ${formatPrice(cartTotal())}`);
    cartOption.value = 'cart'; cartOption.disabled = cartCount() === 0; select.append(cartOption);
    const query = new URLSearchParams(location.search);
    if (query.get('cart') === '1' && cartCount()) select.value = 'cart';
    else if (findProduct(query.get('id'))) select.value = query.get('id');
    const summary = document.getElementById('checkout-summary');
    const update = () => {
        if (select.value === 'cart') summary.textContent = cartEntries().map(({ item, quantity }) => `${item.title} × ${quantity}`).join('; ') + ` — ${formatPrice(cartTotal())}`;
        else { const item = findProduct(select.value); summary.textContent = item ? `К оплате: ${formatPrice(calculateFinalPrice(item.price, item.discountPercent))}` : ''; }
    };
    select.onchange = update; update();
}

function initValidation() {
    document.querySelectorAll('.order-form').forEach((form, index) => {
        form.noValidate = true;
        form.querySelectorAll('input[type="checkbox"]').forEach((field, i) => { if (!field.id) field.id = `agreement-${index}-${i}`; });
        form.addEventListener('input', event => { if (event.target.willValidate) clearFieldError(event.target); });
        form.addEventListener('change', event => { if (event.target.willValidate) clearFieldError(event.target); });
        form.addEventListener('submit', event => {
            event.preventDefault();
            clearErrors(form);
            let firstInvalid = null;
            Array.from(form.elements).forEach(field => {
                const message = validationMessage(field);
                if (message) { showFieldError(field, message); if (!firstInvalid) firstInvalid = field; }
            });
            if (firstInvalid) { firstInvalid.focus(); return; }
            const formData = new FormData(form);
            if (form.id === 'feedback-form') {
                const status = document.getElementById('feedback-status');
                status.textContent = 'Сообщение принято в учебном режиме.'; status.hidden = false;
            } else if (form.closest('dialog')) {
                const status = document.getElementById('success-message');
                status.textContent = `Заявка на ${modalProduct.title} (${modalQuantity} шт.) принята в учебном режиме.`;
                status.hidden = false;
                form.closest('dialog').close();
                notify('Заявка оформлена. Данные не отправляются на сервер.');
            } else {
                const status = document.getElementById('page-order-status');
                status.textContent = 'Заявка успешно оформлена в учебном режиме.'; status.hidden = false;
                if (formData.get('product') === 'cart') { cart = {}; saveCart(); }
            }
            form.reset();
            if (form.id === 'page-order-form') setupOrderPage();
        });
    });
}
