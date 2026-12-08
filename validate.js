// Чистые функции проверки и нормализации ввода.
// Никакого DOM: их можно тестировать по отдельности.

/**
 * Обрезает строку и убирает переводы строк — они ломают текст сообщения WhatsApp.
 * @param {unknown} value
 * @param {number} maxLength
 * @returns {string}
 */
export function sanitizeText(value, maxLength) {
    return String(value ?? "")
        .replace(/[\r\n]+/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, maxLength);
}

/**
 * Оставляет в номере только цифры и ведущий «+».
 * @param {unknown} value
 * @returns {string}
 */
export function normalizePhone(value) {
    return String(value ?? "").replace(/[^\d+]/g, "");
}

/**
 * @param {string} value номер после normalizePhone
 * @returns {boolean}
 */
export function isValidPhone(value) {
    const digits = normalizePhone(value).replace(/^\+/, "");
    return digits.length >= 10 && digits.length <= 15;
}

/**
 * Локальная дата в формате YYYY-MM-DD (без сдвига в UTC).
 * @param {Date} [date]
 * @returns {string}
 */
export function todayISO(date = new Date()) {
    const pad = (part) => String(part).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
