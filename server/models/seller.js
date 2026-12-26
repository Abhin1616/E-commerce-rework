import mongoose from 'mongoose';
import passportLocalMongoose from 'passport-local-mongoose';

const sellerSchema = new mongoose.Schema({
    // Logging out raises this number, which makes every older token invalid.
    tokenVersion: {
        type: Number,
        default: 0
    },
    name: {
        type: String,
        required: true
    },
    username: {
        type: String,
        required: true,
        unique: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    gender: {
        type: String,
        required: true,
        enum: ['male', 'female', 'others']
    },
    phone: {
        type: Number,
        required: true
    },
    businessName: {
        type: String,
        required: true
    },
    address: {
        street: {
            type: String,
            required: true
        },
        district: {
            type: String,
            required: true
        },
        state: {
            type: String,
            required: true
        },
        pincode: {
            type: Number,
            required: true
        }
    },
});

// Password data never leaves the server, including when this document is populated into another.
sellerSchema.set('toJSON', {
    transform: (doc, ret) => {
        delete ret.hash;
        delete ret.salt;
        delete ret.tokenVersion;
        return ret;
    },
});

// Plugin passport-local-mongoose into the Seller schema
sellerSchema.plugin(passportLocalMongoose, { usernameField: 'email' });

// Create a Seller model based on the schema
const Seller = mongoose.model('Seller', sellerSchema);

// Export the Seller model
export default Seller;
