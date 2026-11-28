
// ==================================
// InkSpace — User Model
// Module 03: Database Integration
// ==================================

const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({

    // User's Full Name

    fullName: {
        type: String,
        required: true,
        trim: true
    },

    // Email Address

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    // Hashed Password

    password: {
        type: String,
        required: true
    }

}, {
    timestamps: true,

    toJSON: {
        virtuals: true,
        transform: function (doc, ret) {
            delete ret.password;
            delete ret.__v;
            return ret;
        }
    }
});

// Export User Model

const User = mongoose.model("User", userSchema);

module.exports = User;
