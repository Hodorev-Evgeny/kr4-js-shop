# Контрольная работа №4 — ShopProject

Тема: «JavaScript: интерактивность, DOM, события, формы и валидация».

Основа — адаптивный интернет-магазин `kr3-responsive-shop`, разработанный из КР1. Используется чистый JavaScript, без React и Vue.

## Практическая работа №15

- Сохранены страницы и стили КР3, добавлены `js/data.js` и `js/main.js`.
- Описан объект товара с полями id, title, category, price, discountPercent, rating, isAvailable.
- Реализованы `formatPrice`, `calculateDiscount`, `calculateFinalPrice`, `getProductStatus`, `createProductSummary`.
- Результаты выведены в Console и в учебный блок на главной и в каталоге через `textContent`.
- Существующая логика модального окна и обратной связи перенесена в `js/modal.js`.

`textContent` выводит строку как обычный текст, не интерпретируя её как HTML; поэтому безопаснее для данных из форм, localStorage или API, чем вставка непроверенной строки через innerHTML.

## Запуск

```bash
python3 -m http.server 8000
```

Открыть `http://localhost:8000` и DevTools → Console. Фотографии загружаются с Unsplash.

**Автор:** Ходорев Евгений Иванович  
**Группа:** ЭФБО-02-25
