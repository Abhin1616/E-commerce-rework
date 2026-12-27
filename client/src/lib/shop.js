export const STORE_NAME = 'Cart 16';

export const CATEGORIES = ['Electronics', 'Fashion', 'Accessories', 'Home', 'Kitchen', 'Beauty', 'Sports'];

export const MAX_PER_ITEM = 5;

export const money = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`;

// Mirrors server/utils/pricing.js so the page shows what the server will charge.
export function orderSummary(subtotal, paymentMethod) {
    const discount = Math.floor((subtotal * 0.05) / 100) * 100;
    const delivery = 40;
    const cod = paymentMethod === 'cod' ? 10 : 0;
    return { subtotal, discount, delivery, cod, total: subtotal - discount + delivery + cod };
}

export const STATES = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'];
