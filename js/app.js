// Точка входа: собирает приложение из модулей.
// Здесь только связывание — вся логика лежит в своих слоях.

import { fetchCatalog } from "./catalog.js";
import { CartStore } from "./cart.js";
import { createMoneyFormatter } from "./format.js";
import { openWhatsApp } from "./whatsapp.js";
import { mountMenu } from "./ui/menu.js";
import { mountCartPanel } from "./ui/cart-panel.js";
import { mountBookingForm } from "./ui/booking-form.js";

const $ = (id) => document.getElementById(id);

const dom = {
    menuList: $("menuList"),
    cart: {
        toggle: $("cartToggle"),
        panel: $("cartPanel"),
        items: $("cartItems"),
        total: $("cartTotal"),
        buttonTotal: $("cartButtonTotal"),
        orderType: $("orderType"),
        address: $("deliveryAddress"),
        checkout: $("checkoutButton"),
        close: $("closeCart"),
        status: $("orderStatus"),
    },
    booking: {
        form: $("bookingForm"),
        name: $("customerName"),
        phone: $("customerPhone"),
        date: $("bookingDate"),
        time: $("bookingTime"),
        guests: $("guests"),
        status: $("bookingStatus"),
    },
};

async function start() {
    mountBookingForm({
        form: dom.booking.form,
        fields: {
            name: dom.booking.name,
            phone: dom.booking.phone,
            date: dom.booking.date,
            time: dom.booking.time,
            guests: dom.booking.guests,
        },
        status: dom.booking.status,
        openWhatsApp,
    });

    let catalog;

    try {
        catalog = await fetchCatalog();
    } catch (error) {
        console.error(error);
        dom.menuList.replaceChildren(createMenuStatus("Меню временно недоступно. Обновите страницу."));
        return;
    }

    const money = createMoneyFormatter(catalog.currency);
    const cart = new CartStore(catalog);

    cart.restore(); // до монтирования, чтобы первый рендер уже был с сохранённым заказом

    mountMenu({ container: dom.menuList, cart, money }).render(catalog);
    mountCartPanel({ refs: dom.cart, cart, money, openWhatsApp });
}

/**
 * @param {string} text
 * @returns {HTMLElement}
 */
function createMenuStatus(text) {
    const status = document.createElement("p");
    status.className = "menu-status";
    status.setAttribute("role", "status");
    status.textContent = text;
    return status;
}

start();
