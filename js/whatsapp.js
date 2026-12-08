// Единственное место, где формируется ссылка WhatsApp.

import { CONFIG } from "./config.js";

/**
 * @param {string} text
 */
export function openWhatsApp(text) {
    const url = `https://wa.me/${CONFIG.whatsappPhone}?text=${encodeURIComponent(text)}`;

    // noopener,noreferrer: новая вкладка не получает ссылку на window.opener
    const opened = window.open(url, "_blank", "noopener,noreferrer");

    // Попап заблокирован — переходим в текущей вкладке
    if (!opened) window.location.href = url;
}
