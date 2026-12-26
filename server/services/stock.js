import Product from '../models/product.js';

export async function releaseStock(reserved) {
    for (const { product, quantity } of reserved) {
        await Product.updateOne({ _id: product._id }, { $inc: { quantity } });
    }
}

// Takes stock for every item, or for none. Each update checks and subtracts in one database
// operation, so two buyers cannot both get the last unit.
export async function reserveStock(items) {
    const reserved = [];
    try {
        for (const { productId, quantity } of items) {
            const product = await Product.findOneAndUpdate(
                { _id: productId, isAvailable: true, quantity: { $gte: quantity } },
                { $inc: { quantity: -quantity } },
                { new: true },
            );
            if (!product) {
                await releaseStock(reserved);
                return null;
            }
            reserved.push({ product, quantity, total: product.price * quantity });
        }
    } catch (error) {
        await releaseStock(reserved);
        throw error;
    }
    return reserved;
}
