import { sendError, fail } from '../utils/errors.js';
import Customer from '../models/customer.js';
import jwt from 'jsonwebtoken';
import Product from '../models/product.js';
import Order from '../models/order.js'
import { addressSchema, customerEditSchema } from '../joiSchemas.js';
import Address from '../models/address.js';
import { reserveStock, releaseStock } from '../services/stock.js';
import { orderPrice } from '../utils/pricing.js';
import { pagination, escapeRegex } from '../utils/query.js';
import { cancelOrder } from '../services/orders.js';
import { dispatchDays } from '../services/dispatch.js';
import CheckoutRequest from '../models/checkoutRequest.js';

const ownsAddress = (customer, addressId) => customer.address.some((id) => id.toString() === String(addressId));


export const register = async (req, res) => {
    try {
        const { name, username, email, password, phone, gender } = req.body;

        // Check if the username already exists
        const existingUser = await Customer.findOne({ username });
        if (existingUser) {
            return sendError(res, 400, 'A user with the given username is already registered');
        }

        // Check if the email already exists
        const existingEmail = await Customer.findOne({ email });
        if (existingEmail) {
            return sendError(res, 400, 'A user with the given email is already registered');
        }

        // Check if the phone already exists
        const existingPhone = await Customer.findOne({ phone });
        if (existingPhone) {
            return sendError(res, 400, 'A user with the given phone number is already registered');
        }

        // Use passport-local-mongoose to register the user
        await Customer.register(new Customer({ name, username, email, phone, gender }), password);

        res.status(201).json({ message: 'User registered successfully' });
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
        const user = await Customer.findOne({
            $or: [{ username: identifier }, { email: identifier.toLowerCase() }]
        });
        // The same message for both cases, so nobody can find out which accounts exist.
        const invalid = () => sendError(res, 400, 'Invalid username or password');
        if (!user) return invalid();

        user.authenticate(password, (err, matched) => {
            if (err) return next(err);
            if (!matched) return invalid();
            const token = jwt.sign({ sub: user._id, userType: 'customer', ver: user.tokenVersion }, secret, { expiresIn: '1h' });
            res.json({ token });
        });
    } catch (error) {
        console.error(error);
        sendError(res, 500, 'Something went wrong');
    }
}

const SORTS = {
    newest: { _id: -1 },
    'price-asc': { price: 1, _id: 1 },
    'price-desc': { price: -1, _id: 1 },
};

// One endpoint for browsing: search, category, sort and pages.
export const listProducts = async (req, res) => {
    const { limit, skip } = pagination(req.query);
    try {
        const filter = { isAvailable: true };
        const category = String(req.query.category || '');
        const q = String(req.query.q || '').trim().slice(0, 50);
        if (category) filter.category = category;
        const price = {};
        if (Number(req.query.min) > 0) price.$gte = Number(req.query.min);
        if (Number(req.query.max) > 0) price.$lte = Number(req.query.max);
        if (Object.keys(price).length) filter.price = price;
        // Every word typed must appear in the name or the category.
        if (q) filter.$and = q.split(/\s+/).map((word) => {
            const pattern = new RegExp(escapeRegex(word), 'i');
            return { $or: [{ productName: pattern }, { category: pattern }] };
        });
        const sort = Object.hasOwn(SORTS, req.query.sort) ? SORTS[req.query.sort] : SORTS.newest;
        const [products, total] = await Promise.all([
            Product.find(filter).sort(sort).skip(skip).limit(limit).lean(),
            Product.countDocuments(filter),
        ]);
        res.json({ products, total });
    } catch (error) {
        fail(res, error);
    }
}

export const viewProduct = async (req, res, next) => {
    try {
        const { productId } = req.params;
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.json({ product, dispatchDays: await dispatchDays(product.seller) });
    } catch (error) {
        fail(res, error);
    }
}
export const showAllCategories = async (req, res) => {
    try {
        const categories = await Product.aggregate([
            { $match: { isAvailable: true } },
            { $group: { _id: "$category" } }
        ]);
        const availableCategories = categories.map(category => category._id);
        res.json(availableCategories);
    } catch (error) {
        fail(res, error);
    }
}


export const addToCart = async (req, res, next) => {
    try {
        const { productId } = req.params;
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }
        if (!product.isAvailable || product.quantity < 1) {
            return res.status(400).json({ error: 'Not enough product in stock' });
        }
        const customerId = req.user._id;
        const customer = await Customer.findById(customerId);
        if (!customer) {
            return res.status(404).json({ error: 'Customer not found' });
        }

        // Find the product in the cart
        const cartProductIndex = customer.cart.findIndex(cp => cp.product.toString() === productId);

        // If the product is already in the cart, increase the quantity
        if (cartProductIndex >= 0) {
            if (customer.cart[cartProductIndex].quantity + 1 > product.quantity) {
                return res.status(400).json({ error: 'Not enough product in stock' });
            }
            if (customer.cart[cartProductIndex].quantity >= 5) {
                return res.status(400).json({ error: "We're sorry! Only 5 unit(s) allowed in each orders" });
            }
            customer.cart[cartProductIndex].quantity += 1;
            customer.cart[cartProductIndex].price += product.price; // Assuming product.price is the price per item
        } else {
            // If the product is not in the cart, add it with a quantity of 1 and set the price
            customer.cart.push({ product, quantity: 1, price: product.price });
        }

        await customer.save();
        res.json({ "message": "Added to Cart!" });
    } catch (error) {
        fail(res, error);
    }
}


export const updateCart = async (req, res, next) => {
    try {
        const { productId, action } = req.params; // action can be 'increase', 'decrease', or 'remove'
        const customerId = req.user._id;
        const customer = await Customer.findById(customerId);
        if (!customer) {
            return res.status(404).json({ error: 'Customer not found' });
        }

        // Find the product in the cart
        const cartProductIndex = customer.cart.findIndex(cp => cp.product.toString() === productId);

        // If the product is in the cart, increase or decrease the quantity, or remove it
        if (cartProductIndex >= 0) {
            const product = await Product.findById(productId); // Fetch the product to get its price
            if (!product) {
                return res.status(404).json({ error: 'Product not found' });
            }

            if (action === 'increase') {
                if (customer.cart[cartProductIndex].quantity >= 5) {
                    return res.status(400).json({ error: "We're sorry! Only 5 unit(s) allowed in each orders" });
                }
                customer.cart[cartProductIndex].quantity += 1;
                customer.cart[cartProductIndex].price += product.price;
            } else if (action === 'decrease') {
                if (customer.cart[cartProductIndex].quantity <= 1) {
                    return res.status(400).json({ error: 'Minimum quantity: 1' });
                }
                customer.cart[cartProductIndex].quantity -= 1;
                customer.cart[cartProductIndex].price -= product.price;
            } else if (action === 'remove') {
                customer.cart.splice(cartProductIndex, 1);
            } else {
                return res.status(400).json({ error: 'Invalid action' });
            }
        } else {
            return res.status(404).json({ error: 'Product not in cart' });
        }

        await customer.save();
        res.json({ "message": "Cart updated!" });
    } catch (error) {
        fail(res, error);
    }
};



export const showCart = async (req, res) => {
    try {
        const customer = await Customer.findById(req.user._id).populate('cart.product');
        const userDetails = { name: customer.name, email: customer.email, phone: customer.phone };
        // A product its seller has deleted drops out of the cart.
        const products = customer.cart.filter((item) => item.product);
        // Use today's prices, the same ones the order will charge.
        for (const item of products) item.price = item.product.price * item.quantity;
        const grandTotal = products.reduce((sum, item) => sum + item.price, 0);
        products.length ? res.json({ products, grandTotal, userDetails }) : res.json('Your cart is empty');
    } catch (error) {
        fail(res, error);
    }
}

export const checkout = async (req, res) => {
    try {
        const customer = await Customer.findById(req.user._id).populate(['cart.product', 'address']);
        if (!customer.address.length) return sendError(res, 400, 'Add your Address');
        const userDetails = { name: customer.name, email: customer.email, phone: customer.phone, address: customer.address };
        const { productId } = req.body;
        if (productId) {
            const product = await Product.findById(String(productId));
            if (!product) return sendError(res, 404, 'Product not found');
            return res.json({ product, grandTotal: product.price, userDetails });
        }
        customer.cart = customer.cart.filter((item) => item.product);
        if (!customer.cart.length) return res.json('Your cart is empty');
        for (const { product, quantity } of customer.cart) {
            if (product.quantity < quantity) {
                return sendError(res, 400, `Uh-oh! Only ${product.quantity} units of ${product.productName} are left in stock.`);
            }
        }
        const grandTotal = customer.cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
        res.json({ grandTotal, userDetails });
    } catch (error) {
        fail(res, error);
    }
}

export const orderProduct = async (req, res) => {
    let reserved;
    let claim;
    try {
        const { productId, paymentMethod, requestId } = req.body;
        const customer = await Customer.findById(req.user._id);

        // Use the saved address, and only if it belongs to this customer.
        if (!ownsAddress(customer, req.body.address._id)) return sendError(res, 400, 'Choose one of your saved addresses');
        const address = await Address.findById(req.body.address._id).lean();
        if (!address) return sendError(res, 400, 'Choose one of your saved addresses');

        const items = productId
            ? [{ productId, quantity: 1 }]
            : customer.cart.map((item) => ({ productId: item.product, quantity: item.quantity }));
        if (!items.length) return sendError(res, 404, 'Your cart is empty');

        // A double click or a retry sends the same requestId again. Only the first one buys.
        if (requestId) {
            const key = { customer: customer._id, key: requestId };
            try {
                claim = await CheckoutRequest.create(key);
            } catch (error) {
                if (error.code !== 11000) throw error;
                const first = await CheckoutRequest.findOne(key);
                if (first?.order) return res.json({ message: 'Order placed successfully!' });
                return sendError(res, 409, 'This order is still being placed. Check your orders in a moment.');
            }
        }

        reserved = await reserveStock(items);
        if (!reserved) {
            await claim?.deleteOne(); // nothing was bought, so the buyer may try again
            return sendError(res, 400, 'Some items are out of stock. Check your cart.');
        }

        const totalPrice = reserved.reduce((sum, item) => sum + item.total, 0);
        const { _id, ...shippingAddress } = address;
        const order = await Order.create({
            customer: customer._id,
            products: reserved,
            payment: { totalPrice, payedPrice: orderPrice(totalPrice, paymentMethod), paymentMethod },
            shippingAddress,
        });
        reserved = null; // the order exists now, so the stock stays taken
        if (claim) await CheckoutRequest.updateOne({ _id: claim._id }, { order: order._id });
        claim = null;

        customer.orderHistory.push(order);
        if (!productId) customer.cart = [];
        await customer.save();
        res.json({ message: 'Order placed successfully!' });
    } catch (error) {
        if (reserved) await releaseStock(reserved);
        if (claim) await claim.deleteOne().catch(() => {});
        fail(res, error);
    }
}

export const orderHistory = async (req, res) => {
    try {
        const customer = await Customer.findById(req.user._id)
            .populate({
                path: 'orderHistory',
                options: { sort: { 'createdAt': -1 } }, // Sort orders by createdAt in descending order
                populate: {
                    path: 'products.product', // populate product in each product object
                }
            });
        const allOrders = customer.orderHistory;
        if (!allOrders.length) {
            return res.json("Start shopping to fill your order history!")
        }
        const allOrderedProducts = []
        const otherDetails = []
        for (let order of allOrders) {
            allOrderedProducts.push(order.products)
            const createdAt = new Date(order.createdAt);
            const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' };

            const formattedDate = `Ordered on ${createdAt.toLocaleDateString(undefined, options)}`;
            otherDetails.push([order.payment, order.shippingAddress, formattedDate, order._id, order.createdAt])
        }

        res.status(200).json({ otherDetails, allOrderedProducts });
    } catch (error) {
        fail(res, error);
    }
}

export const profile = async (req, res) => {
    try {
        const customerId = req.user._id;
        const customer = await Customer.findById(customerId).populate("address");
        if (!customer) {
            return res.status(404).json({ error: 'Customer not found' });
        }
        res.json(customer);
    } catch (error) {
        fail(res, error);
    }
}


export const editProfile = async (req, res) => {
    try {
        const customerId = req.user._id; // Get the customer id from req.user
        const { error } = customerEditSchema.validate(req.body);
        if (error) {
            return res.status(400).json({ error: error.details[0].message });
        }
        const update = req.body; // Get the new data from the request body

        // Find the customer by id
        const customer = await Customer.findById(customerId);
        if (!customer) {
            return res.status(404).json({ error: 'Customer not found' });
        }
        // Update the customer's  data
        for (let key in update) {
            customer[key] = update[key];
        }
        // Save the updated customer data
        await customer.save();

        // Send the updated customer data as a response
        res.status(200).json({ message: "User Details edited successfully" });
    } catch (error) {
        // Handle any errors
        fail(res, error);
    }

}
export const addAddress = async (req, res) => {
    try {
        const customerId = req.user._id; // Get the customer id from req.user
        const { error } = addressSchema.validate(req.body);
        if (error) {
            return res.status(400).json({ error: error.details[0].message });
        }
        const update = req.body; // Get the new data from the request body

        // Find the customer by id
        const customer = await Customer.findById(customerId);
        if (!customer) {
            return res.status(404).json({ error: 'Customer not found' });
        }
        const newAddress = new Address(update);
        await newAddress.save();

        // Add the new address to the customer's address array
        customer.address.push(newAddress);

        // Save the updated customer data
        await customer.save();
        // Send the updated customer data as a response
        res.status(200).json({ message: "Address added successfully" });
    }
    catch (error) {
        // Handle any errors
        fail(res, error);
    }

}
export const viewAddress = async (req, res) => {
    try {
        const customer = await Customer.findById(req.user._id);
        if (!ownsAddress(customer, req.params.addressId)) return sendError(res, 404, 'Address not found');
        res.json(await Address.findById(req.params.addressId));
    } catch (error) {
        fail(res, error);
    }
}

export const editAddress = async (req, res) => {
    try {
        const { addressId } = req.params;
        const { error } = addressSchema.validate(req.body);
        if (error) {
            return res.status(400).json({ error: error.details[0].message });
        }
        const update = req.body; // Get the new data from the request body

        // Find the customer who is trying to edit the address
        const customer = await Customer.findById(req.user.id);

        // Check if the addressId is in the customer's address array
        if (!ownsAddress(customer, addressId)) {
            return res.status(403).json({ error: 'You do not have permission to edit this address.' });
        }

        const address = await Address.findByIdAndUpdate(addressId, update, { new: true })
        res.json("Address updated successfully")
    }
    catch (error) {
        // Handle any errors
        fail(res, error);
    }
}

export const deleteAddress = async (req, res) => {
    const { addressId } = req.params;
    try {
        // Find the customer and remove the address reference
        const customerId = req.user._id;
        const customer = await Customer.findById(customerId);
        if (!ownsAddress(customer, addressId)) return sendError(res, 404, 'Address not found');
        if (customer.address.length > 1) {
            await Address.findByIdAndDelete(addressId);
            customer.address = customer.address.filter(id => id.toString() !== addressId);
            await customer.save();
            res.json({ message: "Address removed successfully" });
        } else {
            res.status(400).json({ error: 'Cannot remove the last remaining address.' });
        }
    }
    catch (error) {
        // Handle any errors
        fail(res, error);
    }
}

export const cancelMyOrder = async (req, res) => {
    try {
        const cancelled = await cancelOrder(req.params.orderId, req.user._id);
        if (!cancelled) return sendError(res, 409, 'This order can no longer be cancelled');
        res.json({ message: 'Order cancelled' });
    } catch (error) {
        fail(res, error);
    }
}
