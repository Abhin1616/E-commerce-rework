// Fills the shop with sample products: npm run seed
// Product data and photos come from DummyJSON (https://github.com/Ovi/DummyJSON, MIT licence).
// Safe to run again: it only adds or updates the products of its own "Sample Store" seller.
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import Seller from '../models/seller.js';
import Product from '../models/product.js';

const products = JSON.parse(await readFile(new URL('./sample-products.json', import.meta.url), 'utf8'));
const email = 'sample-store@example.com';

try {
    await mongoose.connect(env.mongoUrl);

    let seller = await Seller.findOne({ email });
    if (!seller) {
        // The password is random and not saved anywhere, so nobody can sign in as this seller.
        seller = await Seller.register(new Seller({
            name: 'Sample Store', username: 'samplestore', email, gender: 'others', phone: 9000000000,
            businessName: 'Sample Store',
            address: { street: 'MG Road', district: 'Ernakulam', state: 'Kerala', pincode: 682016 },
        }), `${randomUUID()}aA1!`);
    }

    await Product.bulkWrite(products.map(({ images, quantity, ...details }) => ({
        updateOne: {
            filter: { seller: seller._id, productName: details.productName },
            update: { $set: { ...details, quantity, isAvailable: true, image: images.map((url, i) => ({ url, filename: `sample-${i}` })) } },
            upsert: true,
        },
    })));
    console.log(`Added or updated ${products.length} sample products.`);
} catch (error) {
    console.error('Seeding failed:', error.message);
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
