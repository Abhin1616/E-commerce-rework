import { sendError, fail } from '../utils/errors.js';
import Seller from '../models/seller.js';
import jwt from 'jsonwebtoken';
import { productSchema, sellerEditSchema, quickEditSchema } from '../joiSchemas.js';
import { pagination } from '../utils/query.js';
import { CANCEL_REASONS, NEXT_STATUS, ORDER_STATUSES, advanceOrder, cancelBySeller, itemFilter, lateFilter, sellerProductIds } from '../services/orders.js';
import { salesSummary } from '../services/sales.js';
import Product from '../models/product.js';
import Order from '../models/order.js';

export const register = async (req, res) => {
    try {
        const { name, username, email, password, phone, businessName, gender } = req.body;

        // Use passport-local-mongoose to register the user
        const { street, district, state, pincode } = req.body.address
        const address = { street, district, state, pincode }
        // Check if the username already exists
        const existingUsername = await Seller.findOne({ username });
        if (existingUsername) {
            return sendError(res, 400, 'This username is already taken. Please try another.');
        }
        // Check if the email already exists
        const existingEmail = await Seller.findOne({ email });
        if (existingEmail) {
            return sendError(res, 400, 'An account with this email already exists. Please use a different email.');
        }

        // Check if the business name already exists
        const existingBusiness = await Seller.findOne({ businessName });
        if (existingBusiness) {
            return sendError(res, 400, 'The business name you have chosen is already in use. Please select a different name.');
        }
        await Seller.register(new Seller({ name, username, email, phone, businessName, gender, address }), password);

        res.status(201).json({ message: 'Seller registered successfully' });
    } catch (error) {
        // 11000 is MongoDB's duplicate-key error: two sign-ups arrived at the same moment.
        if (error.code === 11000 || error.name === 'UserExistsError') return sendError(res, 400, 'An account with these details already exists');
        console.error(error);
        sendError(res, 500, 'Something went wrong');
    }
}

export const login = async (req, res, next, secret) => {
    try {
        const { identifier, password } = req.body;
        const seller = await Seller.findOne({
            $or: [{ username: identifier }, { email: identifier.toLowerCase() }]
        });
        // The same message for both cases, so nobody can find out which accounts exist.
        const invalid = () => sendError(res, 400, 'Invalid username or password');
        if (!seller) return invalid();

        seller.authenticate(password, (err, matched) => {
            if (err) return next(err);
            if (!matched) return invalid();
            const token = jwt.sign({ sub: seller._id, userType: 'seller', ver: seller.tokenVersion }, secret, { expiresIn: '1h' });
            res.json({ token });
        });
    } catch (error) {
        console.error(error);
        sendError(res, 500, 'Something went wrong');
    }
}

export const home = (req, res, next) => {
    res.status(200).json({ message: 'Seller: You have access to this protected route!' });
}

export const addProduct = async (req, res, next) => {
    try {
        const { error } = productSchema.validate(req.body);
        if (error) {
            return res.status(400).json({ error: error.details[0].message });
        }
        if (req.files.length == 0) {
            return res.status(404).json({ error: 'Image is required' });
        }
        const { productName, description, price, quantity, category } = req.body;
        const cloudinaryInfo = req.files.map((file) => ({
            url: file.path,
            filename: file.filename,
            cloudinary: file.cloudinary,
        }));

        const product = new Product({
            productName,
            description,
            price,
            quantity,
            category,
            seller: req.user._id,
            image: cloudinaryInfo,
        });

        await product.save();
        res.status(200).json("Product added successfully!");
    } catch (error) {
        fail(res, error);
    }
};


export const viewAddedProducts = async (req, res) => {
    try {
        const products = await Product.find({ seller: req.user._id })
        res.status(200).json(products);


    } catch (error) {
        fail(res, error);

    }
}

export const viewProfile = async (req, res) => {
    try {
        const seller = await Seller.findById(req.user._id);
        res.status(200).json(seller)

    } catch (error) {
        fail(res, error);

    }
}

export const editProfile = async (req, res) => {
    try {
        const { error } = sellerEditSchema.validate(req.body);
        if (error) {
            return res.status(400).json({ error: error.details[0].message });
        }
        const update = req.body
        const seller = await Seller.findById(req.user._id);
        if (!seller) {
            return res.status(404).json({ error: 'Seller not found' });
        }
        // Update the seller's  data
        for (let key in update) {
            if (key !== 'email' && key !== "username" && key !== "email") {
                seller[key] = update[key];
            }
        }
        await seller.save()
        res.status(200).json({ message: 'Profile updated successfully', seller });


    } catch (error) {
        fail(res, error);

    }
}
export const viewProduct = async (req, res) => {
    try {
        const { productId } = req.params;
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }
        if (product.seller.toString() !== req.user._id.toString()) {
            return res.status(403).json({ error: 'Unauthorized' });
        }
        res.status(200).json(product)

    } catch (error) {
        fail(res, error);

    }
}

export const editProduct = async (req, res) => {
    try {
        const { error } = productSchema.validate(req.body);
        if (error) {
            return res.status(400).json({ error: error.details[0].message });
        }
        const product = await Product.findById(req.params.productId);
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }
        if (product.seller.toString() !== req.user._id.toString()) {
            return res.status(403).json({ error: 'Unauthorized' });
        }
        const update = req.body;

        // Update the product's data
        // Only these fields can change. Anything else in the request, such as the seller, is ignored.
        for (const key of ['productName', 'description', 'price', 'quantity', 'category']) {
            if (update[key] !== undefined) product[key] = update[key];
        }
        if (req.files.length) {
            const images = req.files.map(file => ({ url: file.path, filename: file.filename }));
            product.image.push(...images);
        }


        await product.save();
        res.json({ message: 'Product updated successfully', product });
    } catch (error) {
        fail(res, error);
    }
}


export const toggleIsAvailable = async (req, res) => {
    try {
        const { productId } = req.params;
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }
        if (product.seller.toString() !== req.user._id.toString()) {
            return res.status(403).json({ error: 'Unauthorized' });
        }
        const available = product.isAvailable;
        product.isAvailable = !available;
        await product.save()
        res.json({ product, message: available ? 'Product set to unavailable' : "Product is available now" });
    } catch (error) {
        fail(res, error);
    }
}

export const viewOrders = async (req, res) => {
    try {
        const { status } = req.query;
        if (status && !ORDER_STATUSES.includes(status)) return sendError(res, 400, 'Unknown status');
        const { skip, limit } = pagination(req.query);
        const ids = await sellerProductIds(req.user._id);
        const mine = new Set(ids.map(String));

        const filter = req.query.late ? lateFilter(ids) : itemFilter(ids, status);

        const [orders, total, late, ...counts] = await Promise.all([
            Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit)
                .populate(['products.product', { path: 'customer', select: 'name email phone' }]),
            Order.countDocuments(filter),
            Order.countDocuments(lateFilter(ids)),
            ...ORDER_STATUSES.map((s) => Order.countDocuments(itemFilter(ids, s))),
        ]);

        res.json({
            sellerOrders: orders.map((order) => sellerView(order, mine)),
            total,
            late,
            pages: Math.max(1, Math.ceil(total / limit)),
            counts: Object.fromEntries(ORDER_STATUSES.map((s, i) => [s, counts[i]])),
        });
    } catch (error) {
        fail(res, error);
    }
}

// What a seller may see of an order: their own items, and not the total the buyer paid others.
const sellerView = (order, mine) => {
    const { _id, createdAt, customer, shippingAddress, payment, products } = order.toJSON();
    return {
        _id, createdAt, customer, shippingAddress,
        payment: { paymentMethod: payment.paymentMethod },
        products: products.filter((item) => item.product && mine.has(String(item.product._id))),
    };
};

export const viewSingleOrder = async (req, res) => {
    try {
        // Finds the order only if it includes something this seller sells.
        const ids = await sellerProductIds(req.user._id);
        const order = await Order.findOne({ _id: req.params.orderId, ...itemFilter(ids) })
            .populate(['products.product', { path: 'customer', select: 'name email phone' }]);
        if (!order) return sendError(res, 404, 'Order not found');
        res.json(sellerView(order, new Set(ids.map(String))));
    } catch (error) {
        fail(res, error);
    }
}

export const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        if (!Object.values(NEXT_STATUS).includes(status)) return sendError(res, 400, 'Unknown status');
        const moved = await advanceOrder(req.params.orderId, req.user._id, status);
        if (!moved) return sendError(res, 409, 'This order has changed. Refresh the page and try again.');
        res.json({ message: `Marked as ${status}` });
    } catch (error) {
        fail(res, error);
    }
}

export const cancelSellerItems = async (req, res) => {
    try {
        const { reason } = req.body;
        if (!CANCEL_REASONS.includes(reason)) return sendError(res, 400, 'Choose why you are cancelling');
        const cancelled = await cancelBySeller(req.params.orderId, req.user._id, reason);
        if (!cancelled) return sendError(res, 409, 'This order has changed. Refresh the page and try again.');
        res.json({ message: reason === 'cannot_deliver' ? 'Cancelled and put back in stock' : 'Cancelled. Check the stock number for this product.' });
    } catch (error) {
        fail(res, error);
    }
}

export const viewSalesStatistics = async (req, res) => {
    try {
        res.json(await salesSummary(req.user._id));
    } catch (error) {
        fail(res, error);
    }
}

// Price and stock edited straight from the product list.
export const quickEditProduct = async (req, res) => {
    try {
        const { error, value } = quickEditSchema.validate(req.body);
        if (error) return sendError(res, 400, error.details[0].message);
        const product = await Product.findOneAndUpdate({ _id: req.params.productId, seller: req.user._id }, { $set: value }, { new: true });
        if (!product) return sendError(res, 404, 'Product not found');
        res.json({ product, message: 'Saved' });
    } catch (error) {
        fail(res, error);
    }
}
