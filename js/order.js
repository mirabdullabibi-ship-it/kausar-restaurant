// Сборка текста заказа. Чистая функция: ни DOM, ни сети —
// поэтому её легко проверить и переиспользовать (например, при отправке на сервер).

import { CONFIG } from "./config.js";
import { sanitizeText } from "./validate.js";

/**
 * @param {Object} params
 * @param {import("./cart.js").CartStore} params.cart
 * @param {(value: number) => string} params.money
 * @param {string} params.orderType
 * @param {string} params.address
 * @returns {string}
 */
export function buildOrderMessage({ cart, money, orderType, address }) {
    const lines = ["Здравствуйте! Хочу оформить заказ в Kausar.", ""];

    for (const { dish, quantity, subtotal } of cart.lines()) {
        lines.push(`${dish.name} × ${quantity} — ${money(subtotal)}`);
    }

    lines.push("", `Итого: ${money(cart.total())}`);

    if (orderType === "delivery") {
        lines.push(
            "Способ получения: Доставка",
            `Адрес: ${sanitizeText(address, CONFIG.deliveryAddressMaxLength)}`,
        );
    } else {
        lines.push("Способ получения: Самовывоз");
    }

    return lines.join("\n");
}
