import express from 'express'
import { validate } from '../validate.js';
import { loginSchema, sellerSchema } from '../joiSchemas.js';
import { addProduct, editProduct, editProfile, home, login, register, viewAddedProducts, viewProduct, viewProfile, viewOrders, viewSalesStatistics, toggleIsAvailable, viewSingleOrder, updateOrderStatus, quickEditProduct, cancelSellerItems } from '../controllers/seller.js';
import multer from 'multer';
import { storage } from '../cloudinary/index.js';
const upload = multer({ storage, limits: { fileSize: 2 * 1024 * 1024, files: 5 } })

import { requireAuth } from '../middleware/auth.js';
import { checkId } from '../middleware/common.js';

const sellerRoute = (secret) => {
    const router = express.Router()
    const isAuthenticated = requireAuth('seller');
    for (const name of ['productId', 'orderId']) router.param(name, checkId);
    router.get("/verify-token", isAuthenticated, (req, res) => {
        res.status(200).json({ message: "Token valid" });
    })
    router.post('/register', validate(sellerSchema), register)
    router.post('/login', validate(loginSchema), (req, res, next) => login(req, res, next, secret))
    router.get("/home/products", isAuthenticated, viewAddedProducts)
    router.get('/home/products/:productId', isAuthenticated, viewProduct);
    router.patch('/home/products/:productId', isAuthenticated, upload.array('image'), editProduct);
    router.patch('/home/products/:productId/toggle-availability', isAuthenticated, toggleIsAvailable);
    router.get("/home/view-orders", isAuthenticated, viewOrders)
    router.get("/home/view-orders/:orderId", isAuthenticated, viewSingleOrder)
    router.patch('/home/view-orders/:orderId/status', isAuthenticated, updateOrderStatus);
    router.post('/home/view-orders/:orderId/cancel', isAuthenticated, cancelSellerItems);
    router.patch('/home/products/:productId/quick', isAuthenticated, quickEditProduct);
    router.get("/home/view-sales-statistics", isAuthenticated, viewSalesStatistics)
    router.route('/home')
        .get(isAuthenticated, home)
        .post(isAuthenticated, upload.array('image'), addProduct);
    router.route('/profile')
        .get(isAuthenticated, viewProfile)
        .patch(isAuthenticated, editProfile)
    return router;
}

export default sellerRoute
