import mongoose from 'mongoose';

// One row for each time a buyer presses "Place order". The unique index lets only the first
// copy of a repeated request through, even when the copies reach different servers.
const schema = new mongoose.Schema({
    customer: { type: mongoose.Schema.Types.ObjectId, required: true },
    key: { type: String, required: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
    createdAt: { type: Date, default: Date.now, expires: 24 * 60 * 60 },
});
schema.index({ customer: 1, key: 1 }, { unique: true });

export default mongoose.model('CheckoutRequest', schema);
