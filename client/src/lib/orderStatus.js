export const STEPS = ['placed', 'packed', 'shipped', 'delivered'];

export const STATUS = {
    placed: { label: 'Placed', tone: 'bg-sand/40 text-espresso' },
    packed: { label: 'Packed', tone: 'bg-caramel/15 text-caramel-dark' },
    shipped: { label: 'Shipped', tone: 'bg-espresso text-cream' },
    delivered: { label: 'Delivered', tone: 'bg-green-100 text-green-800' },
    cancelled: { label: 'Cancelled', tone: 'bg-red-100 text-red-800' },
};

export const CANCEL_REASONS = { out_of_stock: 'Out of stock', damaged: 'Item damaged', cannot_deliver: 'Cannot deliver to this address' };

// An order waiting more than two days to ship. Matches LATE_AFTER on the server.
export const daysWaiting = (order) => {
    const open = order.products.some((item) => ['placed', 'packed'].includes(item.status || 'placed'));
    const days = (Date.now() - new Date(order.createdAt)) / 86400000;
    return open && days > 2 ? Math.floor(days) : 0;
};

export const statusOf = (item) => item.status || 'placed';

// The button a seller presses to move an item out of its current stage.
export const NEXT_ACTION = {
    placed: { to: 'packed', label: 'Mark as packed' },
    packed: { to: 'shipped', label: 'Mark as shipped' },
    shipped: { to: 'delivered', label: 'Mark as delivered' },
};

// An order with several items is only as far along as its slowest one.
export const orderStage = (items) => STEPS.find((step) => items.some((item) => statusOf(item) === step)) || 'cancelled';
