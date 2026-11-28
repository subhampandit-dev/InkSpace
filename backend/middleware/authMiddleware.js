
// ==================================
// InkSpace — Authentication Middleware
// Module 04: CRUD Operations
// ==================================

const jwt = require("jsonwebtoken");
const User = require("../models/user");

// ==================================
// Protect Routes
// ==================================

const protect = async (req, res, next) => {
    try {
        let token;

        // Extract JWT Token

        if (
            req.headers.authorization &&
            req.headers.authorization.startsWith("Bearer ")
        ) {
            token = req.headers.authorization.split(" ")[1];
        }

        // Check Token

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Not authorized. Please log in."
            });
        }

        // Verify Token

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Find Logged-in User

        const user = await User.findById(decoded.id)
            .select("-password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User no longer exists."
            });
        }

        // Attach User to Request

        req.user = user;

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired authentication token."
        });
    }
};

// ==================================
// Export Middleware
// ==================================

module.exports = { protect };
