// Форма бронирования: валидация, сообщения рядом с полями, сборка текста для WhatsApp.

import { CONFIG } from "../config.js";
import { isValidPhone, normalizePhone, sanitizeText, todayISO } from "../validate.js";

/**
 * @param {Object} params
 * @param {HTMLFormElement} params.form
 * @param {{ name: HTMLInputElement, phone: HTMLInputElement, date: HTMLInputElement, time: HTMLInputElement, guests: HTMLSelectElement }} params.fields
 * @param {HTMLElement} params.status
 * @param {(text: string) => void} params.openWhatsApp
 */
export function mountBookingForm({ form, fields, status, openWhatsApp }) {
    syncMinDate();
    fields.date.addEventListener("focus", syncMinDate);
    form.addEventListener("submit", onSubmit);

    // Дата пересчитывается при каждом фокусе: вкладка может висеть открытой сутками
    function syncMinDate() {
        fields.date.min = todayISO();
    }

    /** @param {SubmitEvent} event */
    function onSubmit(event) {
        event.preventDefault();

        const name = sanitizeText(fields.name.value, CONFIG.guestNameMaxLength);
        const phone = normalizePhone(fields.phone.value);
        const date = fields.date.value;
        const time = fields.time.value;
        const guests = fields.guests.value;

        if (!name || !phone || !date || !time) {
            showError("Заполните имя, телефон, дату и время.", fields.name);
            return;
        }

        if (!isValidPhone(phone)) {
            showError("Проверьте номер телефона: нужно от 10 до 15 цифр.", fields.phone);
            return;
        }

        if (date < todayISO()) {
            showError("Дата уже прошла — выберите другую.", fields.date);
            return;
        }

        setStatus("");

        openWhatsApp([
            "Здравствуйте! Хочу забронировать столик в Kausar.",
            `Имя: ${name}`,
            `Телефон: ${phone}`,
            `Дата: ${date}`,
            `Время: ${time}`,
            `Количество гостей: ${guests}`,
        ].join("\n"));
    }

    /**
     * @param {string} message
     * @param {HTMLElement} field
     */
    function showError(message, field) {
        setStatus(message, true);
        field.focus();
    }

    /**
     * @param {string} message
     * @param {boolean} [isError]
     */
    function setStatus(message, isError = false) {
        status.textContent = message;
        status.classList.toggle("is-error", isError);
    }
}
