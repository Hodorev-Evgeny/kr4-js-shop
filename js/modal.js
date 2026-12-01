const orderDialog = document.getElementById('order-dialog');
const orderButtons = document.querySelectorAll('.product-card__button');

const closeDialogButton = document.getElementById('close-order-dialog');
const additionalCloseButtons = document.querySelectorAll('[data-close-dialog]');

const selectedProductInput = document.getElementById('selected-product');
const selectedProductLabel = document.getElementById('dialog-selected-product');
const productPriceLabel = document.getElementById('dialog-product-price');
const totalPriceLabel = document.getElementById('dialog-total-price');

const quantityValue = document.getElementById('quantity-value');
const quantityMinus = document.getElementById('quantity-minus');
const quantityPlus = document.getElementById('quantity-plus');

const orderForm = document.getElementById('order-form');
const successMessage = document.getElementById('success-message');

let currentPrice = 0;
let quantity = 1;
let lastOrderButton = null;

function updateTotal() {
    if (quantityValue) {
        quantityValue.textContent = quantity;
    }

    if (totalPriceLabel) {
        totalPriceLabel.textContent = `${currentPrice * quantity} руб.`;
    }

    if (quantityMinus) {
        quantityMinus.disabled = quantity <= 1;
    }
}

if (orderDialog && selectedProductInput) {
    orderButtons.forEach((button) => {
        button.addEventListener('click', () => {
            lastOrderButton = button;
            const card = button.closest('.product-card');
            const productName = button.dataset.product || 'Товар';

            const priceElement = card?.querySelector('.product-card__price');
            const priceText = priceElement?.textContent || '0';

            currentPrice = Number(priceText.replace(/\D/g, '')) || 0;
            quantity = 1;

            selectedProductInput.value = productName;

            if (selectedProductLabel) {
                selectedProductLabel.textContent = productName;
            }

            if (productPriceLabel) {
                productPriceLabel.textContent = `${currentPrice} руб.`;
            }

            updateTotal();
            orderDialog.showModal();
        });
    });

    if (quantityPlus) {
        quantityPlus.addEventListener('click', () => {
            quantity += 1;
            updateTotal();
        });
    }

    if (quantityMinus) {
        quantityMinus.addEventListener('click', () => {
            if (quantity > 1) {
                quantity -= 1;
                updateTotal();
            }
        });
    }

    const closeDialog = () => orderDialog.close();

    if (closeDialogButton) {
        closeDialogButton.addEventListener('click', closeDialog);
    }

    additionalCloseButtons.forEach((button) => {
        button.addEventListener('click', closeDialog);
    });

    orderDialog.addEventListener('close', () => {
        if (lastOrderButton?.isConnected) lastOrderButton.focus();
    });

    orderDialog.addEventListener('click', (event) => {
        if (event.target === orderDialog) {
            closeDialog();
        }
    });
}

if (orderForm && orderDialog && successMessage) {
    orderForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const formElements = Array.from(orderForm.elements);

        formElements.forEach((element) => {
            if (element.willValidate) {
                element.removeAttribute('aria-invalid');
            }
        });

        if (!orderForm.checkValidity()) {
            formElements.forEach((element) => {
                if (element.willValidate && !element.checkValidity()) {
                    element.setAttribute('aria-invalid', 'true');
                }
            });

            orderForm.reportValidity();
            return;
        }

        successMessage.hidden = false;
        orderForm.reset();
        orderDialog.close();

        successMessage.scrollIntoView({
            behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
            block: 'center'
        });
    });
}

const feedbackForm = document.getElementById('feedback-form');
if (feedbackForm) {
    feedbackForm.addEventListener('submit', event => {
        event.preventDefault();
        const status = document.getElementById('feedback-status');
        status.textContent = 'Сообщение принято в учебном режиме.';
        status.hidden = false;
        feedbackForm.reset();
    });
}
