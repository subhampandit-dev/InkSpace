
// ==================================
// InkSpace — Authentication Controller
// Module 04: JWT Authentication
// ==================================

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user");

// ==================================
// Email Validation
// ==================================

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ==================================
// Remove Sensitive User Information
// ==================================

function sanitizeUser(user) {
    return {
        id: user._id.toString(),
        fullName: user.fullName,
        email: user.email,
        createdAt: user.createdAt
    };
}

// ==================================
// Generate JWT Token
// ==================================

function generateToken(userId) {

    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not configured.");
    }

    return jwt.sign(
        { id: userId.toString() },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
}

// ==================================
// Register User
// POST /api/auth/register
// ==================================

const registerUser = async (req, res, next) => {
    try {
        const { fullName, email, password } = req.body || {};

        if (
            typeof fullName !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Full name, email and password are required."
            });
        }

        const cleanName = fullName.trim();
        const cleanEmail = email.trim().toLowerCase();

        // Validate Name

        if (cleanName.length < 2 || cleanName.length > 80) {
            return res.status(400).json({
                success: false,
                message: "Full name must contain 2 to 80 characters."
            });
        }

        // Validate Email

        if (
            cleanEmail.length > 254 ||
            !isValidEmail(cleanEmail)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });
        }

        // Validate Password

        if (
            password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters and not exceed 72 UTF-8 bytes."
            });
        }

        // Check Existing User

        const existingUser = await User.findOne({
            email: cleanEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        // Hash Password

        const hashedPassword = await bcrypt.hash(password, 12);

        // Create User

        const newUser = new User({
            fullName: cleanName,
            email: cleanEmail,
            password: hashedPassword
        });

        await newUser.save();

        // Success Response

        return res.status(201).json({
            success: true,
            message: "Account registered successfully.",
            user: sanitizeUser(newUser)
        });

    } catch (error) {

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        next(error);
    }
};

// ==================================
// Login User
// POST /api/auth/login
// ==================================

const loginUser = async (req, res, next) => {
    try {
        const { email, password } = req.body || {};

        // Validate Input

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        // Validate Email and Password

        if (
            cleanEmail.length > 254 ||
            !isValidEmail(cleanEmail) ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        // Find User

        const user = await User.findOne({
            email: cleanEmail
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        // Verify Password

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        // Generate JWT Token

        const token = generateToken(user._id);

        // Success Response

        return res.status(200).json({
            success: true,
            message: "Login successful.",
            token,
            user: sanitizeUser(user)
        });

    } catch (error) {
        next(error);
    }
};

// ==================================
// Export Controller Functions
// ==================================

module.exports = {
    registerUser,
    loginUser
};
