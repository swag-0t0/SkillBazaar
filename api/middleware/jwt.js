import jwt from "jsonwebtoken"
import createError from "../utils/createError.js";

export const verifyToken = (req, res, next) => {
    try {
        const cookieToken = req.cookies?.accessToken;
        const headerAuth = req.headers?.authorization;
        const token = cookieToken || (headerAuth?.startsWith('Bearer ') ? headerAuth.slice(7) : headerAuth);

        if (!token) return next(createError(401, "Please login first"));

        jwt.verify(token, process.env.JWT_KEY, (err, payload) => {
            if (err) return next(createError(403, "Session expired. Please login again"));
            req.userId = payload.id;
            req.isSeller = payload.isSeller;
            next();
        });
    } catch (error) {
        next(createError(500, "Authentication error"));
    }
};