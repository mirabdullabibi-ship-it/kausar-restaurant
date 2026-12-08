// Представление меню. Получает контейнер и корзину снаружи,
// о глобальном состоянии ничего не знает.

// Карточка занимает треть контейнера на широком экране, иначе всю ширину.
const IMAGE_SIZES = "(min-width: 700px) 33vw, 100vw";
const IMAGE_WIDTH = 800;
const IMAGE_HEIGHT = 533;

/**
 * @param {Object} params
 * @param {HTMLElement} params.container
 * @param {import("../cart.js").CartStore} params.cart
 * @param {(value: number) => string} params.money
 */
export function mountMenu({ container, cart, money }) {
    /** @type {Map<string, HTMLElement>} */
    const quantityLabels = new Map();

    container.addEventListener("click", handleClick);
    cart.subscribe(syncQuantities);

    /**
     * Один делегированный обработчик на весь список вместо двух кнопок на карточку.
     * @param {MouseEvent} event
     */
    function handleClick(event) {
        const button = event.target.closest("button[data-action][data-id]");
        if (!button || !container.contains(button)) return;

        const delta = button.dataset.action === "increment" ? 1 : -1;
        cart.increment(button.dataset.id, delta);
    }

    function syncQuantities() {
        for (const [id, label] of quantityLabels) {
            label.textContent = String(cart.quantityOf(id));
        }
    }

    /**
     * @param {import("../catalog.js").Catalog} catalog
     */
    function render(catalog) {
        quantityLabels.clear();

        const fragment = document.createDocumentFragment();
        for (const dish of catalog.dishes.values()) {
            fragment.append(createCard(dish));
        }

        container.replaceChildren(fragment);
        syncQuantities();
    }

    /**
     * @param {import("../catalog.js").Dish} dish
     * @returns {HTMLElement}
     */
    function createCard(dish) {
        const card = document.createElement("article");
        card.className = "menu-card";

        if (dish.image) card.append(createImage(dish));

        const title = document.createElement("h3");
        title.textContent = `${dish.emoji} ${dish.name}`.trim();

        const description = document.createElement("p");
        description.textContent = dish.description;

        const price = document.createElement("div");
        price.className = "price";
        price.textContent = money(dish.price);

        const controls = document.createElement("div");
        controls.className = "quantity-control";

        const quantity = document.createElement("span");
        quantity.className = "qty";
        quantity.textContent = String(cart.quantityOf(dish.id));
        quantityLabels.set(dish.id, quantity);

        controls.append(
            createQuantityButton("−", "decrement", dish),
            quantity,
            createQuantityButton("+", "increment", dish),
        );

        card.append(title, description, price, controls);
        return card;
    }

    /**
     * @param {import("../catalog.js").Dish} dish
     */
    function createImage(dish) {
        const image = document.createElement("img");
        image.className = "food-image";
        image.src = dish.image;
        if (dish.imageSrcset) {
            image.srcset = dish.imageSrcset;
            image.sizes = IMAGE_SIZES;
        }
        image.width = IMAGE_WIDTH;
        image.height = IMAGE_HEIGHT;
        image.alt = dish.name;
        image.loading = "lazy";
        image.decoding = "async";
        return image;
    }

    /**
     * @param {string} label
     * @param {"increment"|"decrement"} action
     * @param {import("../catalog.js").Dish} dish
     */
    function createQuantityButton(label, action, dish) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = label;
        button.dataset.action = action;
        button.dataset.id = dish.id;
        button.setAttribute(
            "aria-label",
            action === "increment" ? `Добавить порцию: ${dish.name}` : `Убрать порцию: ${dish.name}`,
        );
        return button;
    }

    return { render };
}
