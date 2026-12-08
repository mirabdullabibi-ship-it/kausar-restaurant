// Форматирование денег. Intl.NumberFormat создаётся один раз на модуль,
// а не на каждый вывод цены, как было с toLocaleString("ru-RU").

const numberFormat = new Intl.NumberFormat("ru-RU", {
    maximumFractionDigits: 0,
});

/**
 * Возвращает функцию вывода цены с валютой из данных меню.
 * @param {string} currency
 * @returns {(value: number) => string}
 */
export function createMoneyFormatter(currency) {
    return (value) => {
        const amount = Number(value);
        return `${numberFormat.format(Number.isFinite(amount) ? Math.round(amount) : 0)} ${currency}`;
    };
}
