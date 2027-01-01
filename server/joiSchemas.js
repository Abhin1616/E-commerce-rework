import Joi from 'joi';

// Both fields must be plain strings, so nobody can send a database query object instead.
const loginSchema = Joi.object({
    identifier: Joi.string().trim().max(100).required(),
    password: Joi.string().max(128).required()
}).unknown(false);

const customerSchema = Joi.object({
    name: Joi.string().trim().max(60).required(),
    username: Joi.string().alphanum().min(3).max(30).required(),
    email: Joi.string().trim().lowercase().email().max(100).required(),
    gender: Joi.string().valid("male", "female", "others").required(),
    password: Joi.string()
        .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,30}$'))
        .required(),

    phone: Joi.number().custom((value, helper) => {
        if (value.toString().length !== 10) {
            return helper.message('Phone number must have 10 digits.');
        }
        return value;
    }, 'Phone number validation').required()
}).unknown(false);

const customerEditSchema = Joi.object({
    name: Joi.string().trim().max(60).required(),
    gender: Joi.string().valid("male", "female", "others").required(),
    phone: Joi.number().custom((value, helper) => {
        if (value.toString().length !== 10) {
            return helper.message('Phone number must have 10 digits.');
        }
        return value;
    }, 'Phone number validation').required()
}).unknown(false);

const sellerSchema = Joi.object({
    name: Joi.string().trim().max(60).required(),
    username: Joi.string().alphanum().min(3).max(30).required(),
    email: Joi.string().trim().lowercase().email().max(100).required(),
    gender: Joi.string().valid("male", "female", "others").required(),
    password: Joi.string()
        .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,30}$'))
        .required(),

    phone: Joi.number().custom((value, helper) => {
        if (value.toString().length !== 10) {
            return helper.message('Phone number must have 10 digits.');
        }
        return value;
    }, 'Phone number validation').required(),
    businessName: Joi.string().trim().max(80).required(),
    address: {
        street: Joi.string().trim().max(120).required(),
        district: Joi.string().trim().max(60).required(),
        state: Joi.string().valid("Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana",
            "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
            "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana",
            "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal").required(),
        pincode: Joi.number().custom((value, helper) => {
            if (value.toString().length !== 6) {
                return helper.message('Pincode must have 6 digits.');
            }
            return value;
        }, 'Pincode validation').required()


    }
}).unknown(false);

const sellerEditSchema = Joi.object({
    name: Joi.string().trim().max(60).required(),
    phone: Joi.number().custom((value, helper) => {
        if (value.toString().length !== 10) {
            return helper.message('Phone number must have 10 digits.');
        }
        return value;
    }, 'Phone number validation').required(),
    gender: Joi.string().valid("male", "female", "others").required(),
    businessName: Joi.string().trim().max(80).required(),
    address: {
        street: Joi.string().trim().max(120).required(),
        district: Joi.string().trim().max(60).required(),
        state: Joi.string().valid("Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana",
            "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
            "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana",
            "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal").required(),
        pincode: Joi.number().custom((value, helper) => {
            if (value.toString().length !== 6) {
                return helper.message('Pincode must have 6 digits.');
            }
            return value;
        }, 'Pincode validation').required()


    }
}).unknown(false);

const productSchema = Joi.object({
    productName: Joi.string().required(),
    description: Joi.string().required(),
    price: Joi.number().min(0).required(),
    quantity: Joi.number().min(0).required(),
    category: Joi.string().required(),
}).unknown(true);

const quickEditSchema = Joi.object({
    price: Joi.number().integer().min(1).max(10000000),
    quantity: Joi.number().integer().min(0).max(100000),
}).min(1).unknown(false);

const addressSchema = Joi.object({
    addressType: Joi.string().valid("home", "work").required(),
    buildingName: Joi.string().required(),
    street: Joi.string().required(),
    phone: Joi.number().custom((value, helper) => {
        if (value.toString().length !== 10) {
            return helper.message('Phone number must have 10 digits.');
        }
        return value;
    }, 'Phone number validation').required(),
    landmark: Joi.string(),
    district: Joi.string().required(),
    state: Joi.string().valid("Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana",
        "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
        "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana",
        "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal").required(),
    pincode: Joi.number().custom((value, helper) => {
        if (value.toString().length !== 6) {
            return helper.message('Pincode must have 6 digits.');
        }
        return value;
    }, 'Pincode validation').required()
});
const objectId = Joi.string().hex().length(24);
const orderSchema = Joi.object({
    paymentMethod: Joi.string().valid('upi', 'cod', 'card').required(),
    address: Joi.object({ _id: objectId.required() }).unknown(true).required(),
    productId: objectId,
    requestId: Joi.string().guid()
}).unknown(true);


export { loginSchema, customerSchema, sellerSchema, productSchema, addressSchema, customerEditSchema, sellerEditSchema, orderSchema, quickEditSchema };