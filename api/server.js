import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import userRoute from "./routes/user.route.js"
import authRoute from "./routes/auth.route.js"
import gigRoute from "./routes/gig.route.js"
import reviewRoute from "./routes/review.route.js"
import orderRoute from "./routes/order.route.js"                     //server e route dei na ar barbar error khai
import conversationRoute from "./routes/conversation.route.js"
import messageRoute from "./routes/message.route.js"
import paymentRoute from "./routes/payment.route.js"
import profileRoute from "./routes/profile.route.js"
import categoryRoute from "./routes/category.route.js";
import favouriteRoute from "./routes/favourite.route.js";
import cookieParser from "cookie-parser"
import cors from "cors"
import { Server } from "socket.io";

dotenv.config({path: "../.env"})
const app = express()


const connect = async () => {
    try {
        await mongoose.connect(process.env.MONGO);
        console.log("Connected")
    } catch (error) {
        console.log(error);
    }

}

const allowedOrigins = Array.from(
    new Set(
        [
            "http://localhost:5173",
            "https://skillbazaar-client.onrender.com",
            process.env.CLIENT_URL,
        ].filter(Boolean)
    )
);

app.use(express.json())
app.use(cookieParser());
app.use(cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization", "Accept"],
    exposedHeaders: ["set-cookie"]

}));
app.use("/api/messages", messageRoute)
app.use("/api/conversations", conversationRoute)
app.use("/api/orders", orderRoute)
app.use("/api/reviews", reviewRoute)
app.use("/api/gigs", gigRoute);
app.use("/api/auth", authRoute);
app.use("/api/users", userRoute)
app.use("/api/payment", paymentRoute)
app.use("/api/profile", profileRoute)
app.use("/api/categories", categoryRoute);
app.use("/api/favourites", favouriteRoute);
app.use((err, req, res, next) => {
    const errorStatus = err.status || 500
    const errorMessage = err.message || "Something went Wrong"

    return res.status(errorStatus).send(errorMessage)
}
)

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok' });
});

const PORT = process.env.PORT || 8800;

const server = app.listen(PORT, () => {
    connect();
    console.log(`Backend server is running on port ${PORT}`);
});


const io = new Server(server, {
    cors: {
        origin: allowedOrigins,
        methods: ["GET", "POST", "PUT", "DELETE"],
    },
});

let onlineUsers = new Map();

io.on("connection", (socket) => {
    socket.on("addUser", (userId) => {
        onlineUsers.set(userId, socket.id);
    });

    socket.on("sendMessage", ({ senderId, receiverId, message }) => {
        const receiverSocket = onlineUsers.get(receiverId);
        if (receiverSocket) {
            io.to(receiverSocket).emit("getMessage", {
                senderId,
                message,
            });
        }
    });

    socket.on("disconnect", () => {
        for (const [key, value] of onlineUsers.entries()) {
            if (value === socket.id) {
                onlineUsers.delete(key);
                break;
            }
        }
    });
});


