// InkSpace - Backend Server
// Module 02: Frontend Integration

require("dotenv").config();

const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const blogRoutes = require("./routes/blogRoutes");
const connectDB = require("./config/db");

const {
    notFound,
    errorHandler
} = require("./middleware/errorHandler");

const app = express();

// CORS Configuration
const corsOptions = {
    origin: [
        "https://inkspace-frontend.vercel.app",
        "http://localhost:5500",
        "http://127.0.0.1:5500"
    ],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
};

app.use(cors(corsOptions));
const PORT = process.env.PORT || 5000;

// Security configuration

app.disable("x-powered-by");

// CORS configuration

app.use(cors({
    origin: [
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ],
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type"]
}));

// Request middleware

app.use(express.json({ limit: "2mb" }));

app.use(express.urlencoded({
    extended: true,
    limit: "2mb"
}));

// Welcome route

app.get("/", function (req, res) {
    res.json({
        success: true,
        message: "Welcome to the InkSpace API",
        version: "1.0.0"
    });
});

// Health check

app.get("/api/health", function (req, res) {
    res.status(200).json({
        success: true,
        message: "InkSpace server is running",
        environment: process.env.NODE_ENV || "development",
        timestamp: new Date().toISOString()
    });
});

// API routes

app.use("/api/auth", authRoutes);
app.use("/api/blogs", blogRoutes);

// Error middleware

app.use(notFound);
app.use(errorHandler);


// Start Server After Database Connection

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, "0.0.0.0", () => {
            console.log("");
            console.log("================================");
            console.log("   InkSpace Backend Server");
            console.log("================================");
            console.log(`Server: http://"0.0.0.0":${PORT}`);
            console.log(`Health: http://"0.0.0.0":${PORT}/api/health`);
            console.log(`Environment: ${process.env.NODE_ENV}`);
            console.log("MongoDB integration enabled");
            console.log("================================");
            console.log("");
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
