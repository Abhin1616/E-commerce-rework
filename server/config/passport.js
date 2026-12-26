import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import { Strategy as JWTStrategy, ExtractJwt as ExtractJWT } from 'passport-jwt';
import Customer from '../models/customer.js';
import Seller from '../models/seller.js';
import { env } from './env.js';

// Passport local strategy for username/password authentication
passport.use('customer-local', new LocalStrategy(Customer.authenticate()));
passport.use('seller-local', new LocalStrategy(Seller.authenticate()));

// Passport JWT strategy for token authentication
const jwtOptions = {
    jwtFromRequest: ExtractJWT.fromAuthHeaderAsBearerToken(),
    secretOrKey: env.secret,
    algorithms: ['HS256'],
};

passport.use(
    new JWTStrategy(jwtOptions, async (jwtPayload, done) => {
        try {
            // Check if the user exists in both customer and seller models
            let user = await Customer.findById(jwtPayload.sub).exec();

            if (!user) {
                user = await Seller.findById(jwtPayload.sub).exec();
            }

            // A token from before the last logout carries an old version number.
            if (!user || jwtPayload.ver !== user.tokenVersion) {
                return done(null, false);
            }

            // Include the userType in the user object
            user.userType = jwtPayload.userType;

            return done(null, user);
        } catch (error) {
            return done(error, false);
        }
    })
);

// Serialize user into session
passport.serializeUser((user, done) => {
    done(null, user.id);
});

// Deserialize user from session
passport.deserializeUser(async (id, done) => {
    try {
        // Check if the user is a Customer
        const customer = await Customer.findById(id).exec();
        if (customer) {
            customer.userType = 'customer';
            done(null, customer);
            return;
        }

        // Check if the user is a Seller
        const seller = await Seller.findById(id).exec();
        if (seller) {
            seller.userType = 'seller';
            done(null, seller);
            return;
        }

        // If the user is not found
        done(null, false);
    } catch (error) {
        done(error, false);
    }
});

export default passport;
