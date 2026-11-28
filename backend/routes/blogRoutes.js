
// InkSpace - Blog Routes

const express = require("express");

const {
    createBlog,
    getBlogs,
    getBlogById,
    getAuthorBlogs,
    deleteBlog
} = require("../controllers/blogController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Create a blog
router.post("/", protect, createBlog);

// Get all published blogs
router.get("/", getBlogs);

// Get blogs by author
router.get("/author/:authorId", getAuthorBlogs);

// Get a single published blog
router.get("/:id", getBlogById);

// Delete a blog
router.delete("/:id", protect, deleteBlog);

module.exports = router;
