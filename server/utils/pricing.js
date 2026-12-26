// The server works out what an order costs. The amount sent by the browser is never trusted.
export function orderPrice(subtotal, paymentMethod) {
    const discount = Math.floor((subtotal * 0.05) / 100) * 100; // 5%, rounded down to a multiple of 100
    const delivery = 40;
    const cod = paymentMethod === 'cod' ? 10 : 0;
    return subtotal - discount + delivery + cod;
}
