// The server works out what an order costs. The amount sent by the browser is never trusted.
export const FREE_DELIVERY_FROM = 499;

export function orderPrice(subtotal, paymentMethod) {
    const delivery = subtotal >= FREE_DELIVERY_FROM ? 0 : 40;
    const cod = paymentMethod === 'cod' ? 10 : 0;
    return subtotal + delivery + cod;
}
