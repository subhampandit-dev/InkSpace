// InkSpace - Blog Routes

const express = require("express");

const {
    createBlog,
    getBlogs,
    getBlogById,
    getAuthorBlogs
} = require("../controllers/blogController");

const router = express.Router();

router.post("/", createBlog);

router.get("/", getBlogs);

router.get("/author/:authorId", getAuthorBlogs);

router.get("/:id", getBlogById);

module.exports = router;