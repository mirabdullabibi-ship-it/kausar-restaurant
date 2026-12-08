// Единственное место, где живут константы приложения.
// Значения, приходящие из данных (валюта, блюда), здесь не хранятся.

export const CONFIG = Object.freeze({
    menuUrl: "menu.json",
    whatsappPhone: "77001234567",
    currencyFallback: "₸",
    cartStorageKey: "kausar.cart.v1",
    maxQuantity: 99,
    guestNameMaxLength: 80,
    deliveryAddressMaxLength: 200,
});
