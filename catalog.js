// Слой данных: загрузка menu.json и приведение его к предсказуемой форме.
// Всё, что пришло извне, проверяется здесь — выше уходят только валидные блюда.

import { CONFIG } from "./config.js";

/**
 * @typedef {Object} Dish
 * @property {string} id
 * @property {string} name
 * @property {number} price
 * @property {string} emoji
 * @property {string} description
 * @property {string} image
 * @property {string} imageSrcset
 */

/**
 * @typedef {Object} Catalog
 * @property {string} restaurant
 * @property {string} currency
 * @property {Map<string, Dish>} dishes
 */

/**
 * @param {{ url?: string }} [options]
 * @returns {Promise<Catalog>}
 */
export async function fetchCatalog({ url = CONFIG.menuUrl } = {}) {
    const response = await fetch(url, { cache: "no-cache" });

    if (!response.ok) {
        throw new Error(`Не удалось загрузить меню: HTTP ${response.status}`);
    }

    const data = await response.json();

    if (!Array.isArray(data?.dishes)) {
        throw new Error("menu.json: отсутствует массив dishes");
    }

    const dishes = new Map();
    for (const raw of data.dishes) {
        const dish = normalizeDish(raw);
        if (dish) dishes.set(dish.id, dish);
    }

    if (dishes.size === 0) {
        throw new Error("menu.json: нет валидных блюд");
    }

    return {
        restaurant: readText(data.restaurant, 60) || "Kausar",
        currency: readText(data.currency, 8) || CONFIG.currencyFallback,
        dishes,
    };
}

/**
 * @param {unknown} raw
 * @returns {Dish|null}
 */
function normalizeDish(raw) {
    const id = Number(raw?.id);
    const price = Number(raw?.price);
    const name = readText(raw?.name, 80);

    if (!Number.isInteger(id) || id <= 0) return null;
    if (!Number.isFinite(price) || price <= 0) return null;
    if (!name) return null;

    return {
        id: String(id),
        name,
        price: Math.round(price),
        emoji: readText(raw.emoji, 8) || "🍽️",
        description: readText(raw.description, 200),
        image: readPath(raw.image),
        imageSrcset: readSrcset(raw.imageSrcset),
    };
}

function readText(value, maxLength) {
    return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, maxLength);
}

// Пути к изображениям — только относительные или абсолютные URL,
// чтобы в src не попала схема вроде javascript: или data:text/html.
function readPath(value) {
    const path = String(value ?? "").trim();
    return /^(?:\.{0,2}\/|[a-z0-9_-]+\/)/i.test(path) ? path : "";
}

function readSrcset(value) {
    const srcset = String(value ?? "").trim();
    return /^[\w./%, -]+$/.test(srcset) ? srcset : "";
}
