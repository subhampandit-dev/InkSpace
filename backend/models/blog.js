
// ==================================
// InkSpace — Blog Model
// Module 03: Database Integration
// ==================================

const mongoose = require("mongoose");

// Blog Schema

const blogSchema = new mongoose.Schema({

    // Article Title

    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 120
    },

    // Blog Category

    category: {
        type: String,
        required: true,
        enum: [
            "Technology",
            "Design",
            "Lifestyle",
            "Productivity",
            "Travel",
            "Education",
            "Other"
        ]
    },

    // Short Description

    description: {
        type: String,
        trim: true,
        maxlength: 200,
        default: ""
    },

    // Full Article Content

    content: {
        type: String,
        required: true,
        maxlength: 50000
    },

    // Cover Image

    coverImage: {
        type: String,
        default: ""
    },

    // Author Database Reference

    authorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    // Author Display Name

    author: {
        type: String,
        required: true,
        trim: true
    },

    // Publication Status

    status: {
        type: String,
        enum: ["Draft", "Published"],
        default: "Draft"
    },

    // Word Count

    words: {
        type: Number,
        default: 0,
        min: 0
    },

    // Estimated Reading Time

    readTime: {
        type: String,
        default: "1 min read"
    },

    // Editorial Theme

    theme: {
        type: String,
        default: "art-sage"
    },

    // Formatted Update Date

    updated: {
        type: String,
        default: ""
    }

}, {
    timestamps: true,

    toJSON: {
        virtuals: true,
        transform: function (doc, ret) {
            delete ret.__v;
            return ret;
        }
    }
});

// Database Indexes

blogSchema.index({
    status: 1,
    createdAt: -1
});

blogSchema.index({
    authorId: 1,
    createdAt: -1
});

// Export Blog Model

const Blog = mongoose.model("Blog", blogSchema);

module.exports = Blog;
