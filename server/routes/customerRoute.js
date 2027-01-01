import express from 'express'
import { validate } from '../validate.js';
import { loginSchema, customerSchema, orderSchema } from '../joiSchemas.js';
import { addAddress, addToCart, deleteAddress, editAddress, editProfile, listProducts, login, orderHistory, orderProduct, profile, register, showCart, viewProduct, updateCart, showAllCategories, checkout, viewAddress, cancelMyOrder } from '../controllers/customer.js';

import { requireAuth } from '../middleware/auth.js';
import { checkId } from '../middleware/common.js';

const customerRoutes = (secret) => {
    const router = express.Router()
    const isAuthenticated = requireAuth('customer');
    for (const name of ['productId', 'addressId', 'orderId']) router.param(name, checkId);
    router.get("/verify-token", isAuthenticated, (req, res) => {
        res.status(200).json({ message: "Token valid" });
    })
    router.post('/register', validate(customerSchema), register);
    router.post('/login', validate(loginSchema), (req, res, next) => login(req, res, next, secret))
    router.get('/products', listProducts);

    // Profile related routes
    router.route('/profile')
        .get(isAuthenticated, profile)
        .patch(isAuthenticated, editProfile);

    // Address related routes
    router.post('/profile/address', isAuthenticated, addAddress)

    router.get('/home/categories', showAllCategories)
    router.get("/home/category")
    router.get('/home/products/cart', isAuthenticated, showCart);
    router.post("/home/checkout", isAuthenticated, checkout)
    router.get("/home/products/order-history", isAuthenticated, orderHistory)
    router.post('/home/products/order-history/:orderId/cancel', isAuthenticated, cancelMyOrder);
    router.post('/home/products/order', isAuthenticated, validate(orderSchema), orderProduct);
    router.get('/home/products/:productId', viewProduct);
    router.post('/home/products/:productId/add-to-cart', isAuthenticated, addToCart);
    router.post('/home/products/cart/:productId/:action', isAuthenticated, updateCart);




    router.route('/profile/address/:addressId')
        .get(isAuthenticated, viewAddress)
        .patch(isAuthenticated, editAddress)
        .delete(isAuthenticated, deleteAddress);


    return router;
}

export default customerRoutes;
