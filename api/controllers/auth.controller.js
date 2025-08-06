import User from "../models/user.model.js";
import bcryptjs from "bcryptjs";
import jwt from "jsonwebtoken"
import createError from "../utils/createError.js";
import { OAuth2Client } from 'google-auth-library';
import dotenv from 'dotenv';

dotenv.config();

const googleClient = new OAuth2Client(process.env.VITE_GOOGLE_CLIENT_ID);

// Helper function to validate email format
const isValidEmail = (email) => {
    const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9-]+\.(com|net|org|edu|gov)$/;
    return emailRegex.test(email);
};


export const register = async (req, res, next) => {
    try {
        // Email validation
        if (!isValidEmail(req.body.email)) {
            return next(createError(400, "Invalid email format. Must end in .com, .net, .org, .edu, or .gov"));
        }

        // Password validation on the backend
        const password = req.body.password;
        if (password.length < 8) {
            return next(createError(400, "Password must be at least 8 characters"));
        }
        if (new Set(password.split("")).size < password.length * 0.5) {
            return next(createError(400, "Password must have at least half unique characters"));
        }
        if (!/[a-z/.test(password) || !/[A-Z]/.test(password)) {
            return next(createError(400, "Password must contain both uppercase-lowercase letters"));
        }

        const hash = bcryptjs.hashSync(password, 5)

        const newUser = new User({
            ...req.body,
            password: hash,
        })

        await newUser.save();
        res.status(201).send("user has been created")

    } catch (err) {
        next(err)
    }

}
export const login = async (req, res, next) => {
    try {
        const user = await User.findOne({
            $or: [{ username: req.body.username }, { email: req.body.username }]
        });

        if (!user) return next(createError(404, "User not found"));

        const isCorrect = bcryptjs.compareSync(req.body.password, user.password);
        if (!isCorrect) return next(createError(401, "Wrong password or username/email"));

        const token = jwt.sign(
            {
                id: user._id,
                isSeller: user.isSeller,
            },
            process.env.JWT_KEY,
            { expiresIn: '2h' }
        );

        const { password, ...info } = user._doc;
        
        // Set cookie with better security options
        res.cookie("accessToken", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production', // Only use HTTPS in production
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax', // Provides some CSRF protection
            maxAge: 2 * 60 * 60 * 1000, // 2 hours in milliseconds
        }).status(200).send({ ...info, token }); // Add token to response body
    } catch (err) {
        next(createError(500, "Something went wrong"));
    }
};

export const googleAuth = async (req, res, next) => {
    try {
        // Verify the Google token
        const { credential } = req.body;
        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: process.env.VITE_GOOGLE_CLIENT_ID
        });
        
        const payload = ticket.getPayload();
        
        // Extract user info from the Google payload
        const { email, name, picture, sub } = payload;
        
        // Try to find user by email or Google ID
        let user = await User.findOne({ 
            $or: [
                { email },
                { googleId: sub }
            ] 
        });
        
        if (!user) {
            // Create a random password for the user (they won't use it)
            const randomPassword = Math.random().toString(36).slice(-8);
            const hashedPassword = bcryptjs.hashSync(randomPassword, 5);
            
            // Generate a unique username based on name (removing spaces and adding random digits)
            let username = name.replace(/\s+/g, '').toLowerCase();
            
            // Check if username exists
            const existingUsername = await User.findOne({ username });
            if (existingUsername) {
                // Add random digits to make it unique
                username = `${username}${Math.floor(Math.random() * 10000)}`;
            }
            
            // Create a new user
            user = new User({
                username,
                email,
                password: hashedPassword,
                img: picture,
                country: "Bangladesh", // Required field, so we need a default
                isSeller: false,
                authProvider: 'google',
                googleId: sub
            });
            
            await user.save();
        } else if (!user.googleId) {
            user.googleId = sub;
            user.authProvider = 'google';
            if (!user.img && picture) {
                user.img = picture;
            }
            await user.save();
        }
        
        // Generate JWT token
        const token = jwt.sign(
            {
                id: user._id,
                isSeller: user.isSeller,
            },
            process.env.JWT_KEY,
            { expiresIn: '2h' }
        );
        
       
        const { password, ...info } = user._doc;
        
        console.log("Google auth token being sent:", token); // Debug log
        console.log("Google auth response data:", { ...info, token }); // Debug log

        res.cookie("accessToken", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production', // Only use HTTPS in production
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax', // Provides some CSRF protection
            maxAge: 2 * 60 * 60 * 1000, // 2 hours in milliseconds
        }).status(200).send({ ...info, token }); // Add token to response body
        
    } catch (err) {
        console.error("Google auth error:", err);
        next(createError(500, "Google authentication failed"));
    }
};

export const logout = async (req, res) => {
    try {
        res.clearCookie("accessToken", {
            sameSite: "none",
            secure: true,
        }).status(200).send("Logged Out");
    } catch (err) {
        next(createError(500, "Something went wrong"));
    }
}