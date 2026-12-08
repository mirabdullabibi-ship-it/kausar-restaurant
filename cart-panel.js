// Панель корзины: подписывается на CartStore и перерисовывает только своё содержимое.

import { CONFIG } from "../config.js";
import { buildOrderMessage } from "../order.js";
import { sanitizeText } from "../validate.js";

/**
 * @param {Object} params
 * @param {Object} params.refs
 * @param {HTMLElement} params.refs.panel
 * @param {HTMLButtonElement} params.refs.toggle
 * @param {HTMLElement} params.refs.items
 * @param {HTMLElement} params.refs.total
 * @param {HTMLElement} params.refs.buttonTotal
 * @param {HTMLSelectElement} params.refs.orderType
 * @param {HTMLInputElement} params.refs.address
 * @param {HTMLButtonElement} params.refs.checkout
 * @param {HTMLButtonElement} params.refs.close
 * @param {HTMLElement} params.refs.status
 * @param {import("../cart.js").CartStore} params.cart
 * @param {(value: number) => string} params.money
 * @param {(text: string) => void} params.openWhatsApp
 */
export function mountCartPanel({ refs, cart, money, openWhatsApp }) {
    cart.subscribe(render);

    refs.items.addEventListener("click", handleItemClick);
    refs.toggle.addEventListener("click", () => setOpen(refs.panel.hidden));
    refs.close.addEventListener("click", () => setOpen(false));
    refs.orderType.addEventListener("change", syncDeliveryField);
    refs.checkout.addEventListener("click", checkout);
    document.addEventListener("keydown", handleKeydown);

    syncDeliveryField();
    render();

    /** @param {MouseEvent} event */
    function handleItemClick(event) {
        const button = event.target.closest("button[data-action][data-id]");
        if (!button) return;

        const delta = button.dataset.action === "increment" ? 1 : -1;
        cart.increment(button.dataset.id, delta);
    }

    /** @param {KeyboardEvent} event */
    function handleKeydown(event) {
        if (event.key === "Escape" && !refs.panel.hidden) setOpen(false);
    }

    /** @param {boolean} open */
    function setOpen(open) {
        refs.panel.hidden = !open;
        refs.toggle.setAttribute("aria-expanded", String(open));
    }

    function syncDeliveryField() {
        refs.address.hidden = refs.orderType.value !== "delivery";
    }

    function render() {
        const fragment = document.createDocumentFragment();

        if (cart.isEmpty) {
            const empty = document.createElement("p");
            empty.className = "cart-empty";
            empty.textContent = "Корзина пока пуста";
            fragment.append(empty);
        } else {
            for (const line of cart.lines()) fragment.append(renderLine(line));
        }

        refs.items.replaceChildren(fragment);

        const total = money(cart.total());
        refs.total.textContent = total;
        refs.buttonTotal.textContent = total;
    }

    /**
     * @param {{ dish: import("../catalog.js").Dish, quantity: number, subtotal: number }} line
     */
    function renderLine({ dish, quantity, subtotal }) {
        const item = document.createElement("div");
        item.className = "cart-item";

        const name = document.createElement("div");
        name.className = "cart-item-name";
        name.textContent = dish.name;

        const controls = document.createElement("div");
        controls.className = "cart-item-controls";
        controls.append(
            quantityButton("−", "decrement", dish),
            quantityLabel(quantity),
            quantityButton("+", "increment", dish),
        );

        const price = document.createElement("div");
        price.className = "cart-item-price";
        price.textContent = money(subtotal);

        const bottom = document.createElement("div");
        bottom.className = "cart-item-bottom";
        bottom.append(controls, price);

        item.append(name, bottom);
        return item;
    }

    function quantityLabel(quantity) {
        const label = document.createElement("span");
        label.textContent = String(quantity);
        return label;
    }

    /**
     * @param {string} label
     * @param {"increment"|"decrement"} action
     * @param {import("../catalog.js").Dish} dish
     */
    function quantityButton(label, action, dish) {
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

    function checkout() {
        if (cart.isEmpty) {
            setStatus("Сначала добавьте блюда в корзину.", true);
            setOpen(true);
            return;
        }

        const orderType = refs.orderType.value;
        const address = sanitizeText(refs.address.value, CONFIG.deliveryAddressMaxLength);

        if (orderType === "delivery" && address === "") {
            setStatus("Укажите адрес доставки.", true);
            setOpen(true);
            refs.address.focus();
            return;
        }

        setStatus("");
        openWhatsApp(buildOrderMessage({ cart, money, orderType, address }));
    }

    /**
     * @param {string} message
     * @param {boolean} [isError]
     */
    function setStatus(message, isError = false) {
        refs.status.textContent = message;
        refs.status.classList.toggle("is-error", isError);
    }

    return { setOpen, render };
}
