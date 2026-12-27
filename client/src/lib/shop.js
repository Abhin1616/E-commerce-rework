export const STORE_NAME = 'Cart 16';

export const CATEGORIES = ['Electronics', 'Fashion', 'Accessories', 'Home', 'Kitchen', 'Beauty', 'Sports'];

export const MAX_PER_ITEM = 5;

export const money = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`;

export const FREE_DELIVERY_FROM = 499;

// Mirrors server/utils/pricing.js so the page shows what the server will charge.
export function orderSummary(subtotal, paymentMethod) {
    const delivery = subtotal >= FREE_DELIVERY_FROM ? 0 : 40;
    const cod = paymentMethod === 'cod' ? 10 : 0;
    return { subtotal, delivery, cod, total: subtotal + delivery + cod };
}

export const STATES = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'];
