const FAVORITES_KEY = 'shopproject.favorites';
let favorites = readStorage(FAVORITES_KEY, []);
if (!Array.isArray(favorites)) favorites = [];
favorites = favorites.map(Number);

function toggleFavorite(id) {
    id = Number(id);
    const item = findProduct(id);
    if (!item) return;
    if (favorites.includes(id)) {
        favorites = favorites.filter(value => value !== id);
        notify(`${item.title} удалён из избранного.`);
    } else {
        favorites.push(id);
        notify(`${item.title} добавлен в избранное.`);
    }
    writeStorage(FAVORITES_KEY, favorites);
    updateNavigation();
    renderFavorites();
    refreshToggleButtons();
}

function renderFavorites() {
    renderCards(document.getElementById('favorites-grid'), products.filter(item => favorites.includes(item.id)), 'В избранном пока нет товаров.');
}
