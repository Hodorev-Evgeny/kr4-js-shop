let modalProduct = null;
let modalQuantity = 1;
let modalTrigger = null;

function updateModalQuantity() {
    if (!modalProduct) return;
    document.getElementById('quantity-value').textContent = String(modalQuantity);
    document.getElementById('dialog-total-price').textContent = formatPrice(calculateFinalPrice(modalProduct.price, modalProduct.discountPercent) * modalQuantity);
    document.getElementById('quantity-minus').disabled = modalQuantity <= 1;
    document.getElementById('quantity-plus').disabled = modalQuantity >= 99;
}

function openOrderDialog(id, trigger) {
    const item = findProduct(id);
    const dialog = document.getElementById('order-dialog');
    if (!item || !item.isAvailable) return;
    if (!dialog) { location.href = `order.html?id=${item.id}`; return; }
    modalProduct = item;
    modalQuantity = 1;
    modalTrigger = trigger;
    const form = dialog.querySelector('form');
    clearErrors(form);
    form.reset();
    document.getElementById('selected-product').value = item.title;
    document.getElementById('dialog-selected-product').textContent = item.title;
    document.getElementById('dialog-product-price').textContent = formatPrice(calculateFinalPrice(item.price, item.discountPercent));
    const link = dialog.querySelector('a[href^="order.html"]');
    if (link) link.href = `order.html?id=${item.id}`;
    updateModalQuantity();
    if (!dialog.open) dialog.showModal();
}

function initModal() {
    const dialog = document.getElementById('order-dialog');
    if (!dialog) return;
    document.getElementById('quantity-plus').addEventListener('click', () => { modalQuantity = Math.min(99, modalQuantity + 1); updateModalQuantity(); });
    document.getElementById('quantity-minus').addEventListener('click', () => { modalQuantity = Math.max(1, modalQuantity - 1); updateModalQuantity(); });
    dialog.querySelectorAll('#close-order-dialog, [data-close-dialog]').forEach(button => button.addEventListener('click', () => dialog.close()));
    dialog.addEventListener('click', event => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); } });
    dialog.addEventListener('close', () => { if (modalTrigger?.isConnected) modalTrigger.focus(); });
}
