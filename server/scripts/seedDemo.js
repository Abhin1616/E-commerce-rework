// Creates a demo seller and a demo shopper you can sign in with, and gives the seller some products.
//   npm run seed:demo                  uses the demo seller
//   npm run seed:demo -- <seller id>   gives the products to a seller you already have
// Run `npm run seed` first. The password for the demo accounts comes from DEMO_PASSWORD in .env.
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import Seller from '../models/seller.js';
import Customer from '../models/customer.js';
import Address from '../models/address.js';
import Product from '../models/product.js';

const PRODUCTS = 14;
const sellerId = process.argv[2];
const password = process.env.DEMO_PASSWORD;

// The same rule the sign-up form uses.
if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,30}$/.test(password || '')) {
    console.error('Set DEMO_PASSWORD in server/.env: 8 to 30 characters with a capital, a small letter, a number and one of @$!%*?&');
    process.exit(1);
}
if (sellerId && !mongoose.isValidObjectId(sellerId)) {
    console.error('That seller id is not valid. It should be 24 letters and numbers.');
    process.exit(1);
}

// Creates the account, or resets its password so it always matches .env.
async function account(Model, details) {
    const found = await Model.findOne({ email: details.email });
    if (!found) return Model.register(new Model(details), password);
    await found.setPassword(password);
    return found.save();
}

async function demoSeller() {
    if (sellerId) {
        const seller = await Seller.findById(sellerId);
        if (!seller) throw new Error('No seller has that id');
        return seller;
    }
    return account(Seller, {
        name: 'Demo Seller', username: 'demoseller', email: 'demo-seller@example.com', gender: 'others', phone: 9000000002,
        businessName: 'Demo Traders',
        address: { street: 'MG Road', district: 'Ernakulam', state: 'Kerala', pincode: 682016 },
    });
}

// Moves a few sample products, spread across categories, to this seller.
async function giveProducts(seller) {
    const store = await Seller.findOne({ email: 'sample-store@example.com' });
    if (!store) throw new Error('Run `npm run seed` first');
    const owned = await Product.countDocuments({ seller: seller._id, 'image.filename': 'sample-0' });
    const wanted = PRODUCTS - owned;
    if (wanted <= 0) return 0;

    const available = await Product.find({ seller: store._id, isAvailable: true }).select('category').sort({ _id: 1 }).lean();
    const byCategory = new Map();
    for (const p of available) byCategory.set(p.category, [...(byCategory.get(p.category) || []), p]);
    const picked = [];
    for (let i = 0; picked.length < wanted; i++) {
        const round = [...byCategory.values()].map((list) => list[i]).filter(Boolean);
        if (!round.length) break;
        picked.push(...round.slice(0, wanted - picked.length));
    }
    await Product.updateMany({ _id: { $in: picked.map((p) => p._id) } }, { seller: seller._id });
    return picked.length;
}

try {
    await mongoose.connect(env.mongoUrl);

    const seller = await demoSeller();
    const moved = await giveProducts(seller);

    const shopper = await account(Customer, {
        name: 'Demo Shopper', username: 'demoshopper', email: 'demo-shopper@example.com', gender: 'others', phone: 9000000001,
    });
    // A saved address, so checkout works straight away.
    if (!shopper.address.length) {
        const address = await Address.create({
            addressType: 'home', buildingName: 'Demo House', street: 'MG Road', district: 'Ernakulam',
            state: 'Kerala', pincode: 682016, phone: 9000000001,
        });
        shopper.address.push(address._id);
        await shopper.save();
    }

    console.log(`Gave ${moved} products to ${seller.businessName}.`);
    console.log('Shopper sign in: demoshopper');
    if (!sellerId) console.log('Seller sign in:  demoseller');
    console.log('Password: the DEMO_PASSWORD in your .env');
} catch (error) {
    console.error('Seeding failed:', error.message);
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
