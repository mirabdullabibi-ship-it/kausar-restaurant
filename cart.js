// Состояние корзины. Хранит только пары «id → количество»:
// цена всегда берётся из каталога, поэтому подменить её через localStorage нельзя.
//
// Изменения рассылаются подписчикам (views), а не вызывают их напрямую —
// так корзина не знает о DOM, а представления не знают друг о друге.

import { CONFIG } from "./config.js";

export class CartStore {
    /** @type {Map<string, number>} */
    #items = new Map();

    /** @type {Set<(cart: CartStore) => void>} */
    #listeners = new Set();

    #catalog;
    #storageKey;
    #maxQuantity;

    /**
     * @param {import("./catalog.js").Catalog} catalog
     * @param {{ storageKey?: string, maxQuantity?: number }} [options]
     */
    constructor(catalog, { storageKey = CONFIG.cartStorageKey, maxQuantity = CONFIG.maxQuantity } = {}) {
        this.#catalog = catalog;
        this.#storageKey = storageKey;
        this.#maxQuantity = maxQuantity;
    }

    get isEmpty() {
        return this.#items.size === 0;
    }

    /** @param {string} id */
    quantityOf(id) {
        return this.#items.get(id) ?? 0;
    }

    /**
     * @param {string} id
     * @param {number} next
     */
    setQuantity(id, next) {
        if (!this.#catalog.dishes.has(id)) return;

        const quantity = clamp(toInteger(next), 0, this.#maxQuantity);
        if (quantity === this.quantityOf(id)) return;

        if (quantity === 0) this.#items.delete(id);
        else this.#items.set(id, quantity);

        this.#persist();
        this.#notify();
    }

    /**
     * @param {string} id
     * @param {number} [delta]
     */
    increment(id, delta = 1) {
        this.setQuantity(id, this.quantityOf(id) + delta);
    }

    clear() {
        if (this.isEmpty) return;
        this.#items.clear();
        this.#persist();
        this.#notify();
    }

    /**
     * Позиции заказа с ценой из каталога.
     * @returns {{ dish: import("./catalog.js").Dish, quantity: number, subtotal: number }[]}
     */
    lines() {
        const lines = [];

        for (const [id, quantity] of this.#items) {
            const dish = this.#catalog.dishes.get(id);
            if (!dish) continue;
            lines.push({ dish, quantity, subtotal: dish.price * quantity });
        }

        return lines;
    }

    total() {
        return this.lines().reduce((sum, line) => sum + line.subtotal, 0);
    }

    /**
     * @param {(cart: CartStore) => void} listener
     * @returns {() => void} отписка
     */
    subscribe(listener) {
        this.#listeners.add(listener);
        return () => this.#listeners.delete(listener);
    }

    /**
     * Восстанавливает корзину из localStorage, отбрасывая всё,
     * чего нет в текущем каталоге.
     */
    restore() {
        const stored = this.#read();
        if (!Array.isArray(stored?.items)) return;

        for (const entry of stored.items) {
            const id = String(entry?.id ?? "");
            const quantity = toInteger(entry?.quantity);

            if (!this.#catalog.dishes.has(id)) continue;
            if (quantity < 1) continue;

            this.#items.set(id, clamp(quantity, 1, this.#maxQuantity));
        }

        if (!this.isEmpty) this.#notify();
    }

    #read() {
        try {
            return JSON.parse(localStorage.getItem(this.#storageKey) ?? "null");
        } catch {
            return null; // битый JSON — работаем с пустой корзиной
        }
    }

    #persist() {
        try {
            const items = [...this.#items].map(([id, quantity]) => ({ id, quantity }));
            localStorage.setItem(this.#storageKey, JSON.stringify({ version: 1, items }));
        } catch {
            // приватный режим или переполнение: корзина остаётся в памяти
        }
    }

    #notify() {
        for (const listener of this.#listeners) listener(this);
    }
}

function toInteger(value) {
    const number = Math.trunc(Number(value));
    return Number.isFinite(number) ? number : 0;
}

function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}
