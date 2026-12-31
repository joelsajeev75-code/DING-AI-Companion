
const express = require("express");
const cors = require("cors");
require("dotenv").config();
const mongoose = require("mongoose");
const Conversation = require("./Conversation");
const bcrypt = require("bcryptjs");
const session = require("express-session");
const { MongoStore } = require("connect-mongo");
const User = require("./User");

const { getAIResponse } = require("./ai");

const app = express();

app.use(cors({
    origin: "http://localhost:5500",
    credentials: true
}));
app.use(express.json());
app.use(session({
    secret: process.env.SESSION_SECRET || "ding_secret_key",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
        mongoUrl: process.env.MONGODB_URI
    }),
    cookie: {
        maxAge: 1000 * 60 * 60 * 24,
        httpOnly: true,
        secure: false
    }
}));
mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("DING connected to MongoDB!");
    })
    .catch((error) => {
        console.error("MongoDB connection error:", error.message);
    });

app.get("/", (req, res) => {
    res.send("DING AI Companion is running!");
});

app.get("/status", (req, res) => {
    res.json({
        name: "DING",
        status: "Online"
    });
});
// AUTHENTICATION MIDDLEWARE
function requireLogin(req, res, next) {
    if (!req.session.userId) {
        return res.status(401).json({
            error: "Please login first"
        });
    }

    next();
}
// USER REGISTRATION
app.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                error: "All fields are required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                error: "Password must be at least 8 characters"
            });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                error: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const newUser = await User.create({
            name,
            email,
            password: hashedPassword
        });

        req.session.userId = newUser._id;

        res.status(201).json({
            message: "Registration successful!",
            name: newUser.name
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Registration failed"
        });
    }
});

// USER LOGIN
app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({
                error: "Invalid email or password"
            });
        }

        const validPassword = await bcrypt.compare(
            password,
            user.password
        );

        if (!validPassword) {
            return res.status(401).json({
                error: "Invalid email or password"
            });
        }

        req.session.userId = user._id;

        res.json({
            message: "Login successful!",
            name: user.name
        });

    } catch (error) {
        res.status(500).json({
            error: "Login failed"
        });
    }
});

// CHECK LOGIN STATUS
app.get("/me", async (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({
            error: "Not logged in"
        });
    }

    const user = await User.findById(req.session.userId)
        .select("-password");

    res.json({ user });
});

// USER LOGOUT
app.post("/logout", (req, res) => {
    req.session.destroy(() => {
        res.clearCookie("connect.sid");
        res.json({
            message: "Logged out successfully"
        });
    });
});
app.post("/chat", requireLogin, async (req, res) => {
    try {
        const { message, history = [] } = req.body;

        if (typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                error: "Please enter a message."
            });
        }

        const reply = await getAIResponse(
            message.trim(),
            Array.isArray(history) ? history : []
        );

        res.json({ reply });

    } catch (error) {
        console.error("AI Error:", error.message);

        res.status(500).json({
            error: "DING is having trouble responding. Please try again."
        });
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`DING is running on port ${PORT}`);
});
