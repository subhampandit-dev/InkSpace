
// ==================================
// InkSpace — Authentication Controller
// ==================================

const bcrypt = require("bcryptjs");
const { randomUUID } = require("node:crypto");
const { users } = require("../data/store");

// Email Validation

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Remove Sensitive User Information

function sanitizeUser(user) {
    return {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        createdAt: user.createdAt
    };
}

// ==================================
// Register User
// POST /api/auth/register
// ==================================

const registerUser = async (req, res, next) => {
    try {
        const { fullName, email, password } = req.body || {};

        // Validate Data Types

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

        const existingUser = users.find(
            (user) => user.email === cleanEmail
        );

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        // Hash Password

        const hashedPassword = await bcrypt.hash(password, 12);

        // Check Again After Async Hashing

        if (users.some((user) => user.email === cleanEmail)) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        // Create User

        const newUser = {
            id: randomUUID(),
            fullName: cleanName,
            email: cleanEmail,
            password: hashedPassword,
            createdAt: new Date().toISOString()
        };

        // Save User

        users.push(newUser);

        // Success Response

        return res.status(201).json({
            success: true,
            message: "Account registered successfully.",
            user: sanitizeUser(newUser)
        });

    } catch (error) {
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

        const user = users.find(
            (item) => item.email === cleanEmail
        );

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

        // Success Response

        return res.status(200).json({
            success: true,
            message: "Credentials verified successfully.",
            user: sanitizeUser(user)
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    registerUser,
    loginUser
};
