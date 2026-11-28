
// ==================================
// InkSpace — Blog Controller
// Module 03: MongoDB Integration
// ==================================

const mongoose = require("mongoose");
const User = require("../models/user");
const Blog = require("../models/blog");

const categories = [
    "Technology",
    "Design",
    "Lifestyle",
    "Productivity",
    "Travel",
    "Education",
    "Other"
];

const themes = {
    Technology: "art-blue",
    Design: "art-sand",
    Lifestyle: "art-sage",
    Productivity: "art-rose",
    Travel: "art-lavender",
    Education: "art-moss",
    Other: "art-sage"
};

// ==================================
// Count Words
// ==================================

function countWords(text) {
    const cleaned = text
        .replace(/[*#>`]/g, "")
        .trim();

    return cleaned
        ? cleaned.split(/\s+/).length
        : 0;
}

// ==================================
// Create Blog
// POST /api/blogs
// ==================================

const createBlog = async (req, res, next) => {
    try {
        const {
            title,
            category,
            description,
            content,
            authorId,
            coverImage = "",
            status = "Published",
            draftId
        } = req.body || {};

        // Validate input types

        if (
            typeof title !== "string" ||
            typeof category !== "string" ||
            typeof description !== "string" ||
            typeof content !== "string" ||
            typeof authorId !== "string" ||
            typeof coverImage !== "string" ||
            typeof status !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid or missing blog fields."
            });
        }

        const cleanTitle = title.trim();
        const cleanDescription = description.trim();
        const cleanContent = content.trim();

        // Validate title

        if (
            !cleanTitle ||
            cleanTitle.length > 120
        ) {
            return res.status(400).json({
                success: false,
                message: "Title must contain 1 to 120 characters."
            });
        }

        // Validate category

        if (!categories.includes(category)) {
            return res.status(400).json({
                success: false,
                message: "Please select a valid category."
            });
        }

        // Validate description

        if (
            cleanDescription.length > 200 ||
            (status === "Published" && !cleanDescription)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid blog description."
            });
        }

        // Validate status

        if (!["Draft", "Published"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid publication status."
            });
        }

        const words = countWords(cleanContent);

        // Validate content

        if (
            cleanContent.length > 50000 ||
            (status === "Published" && words < 10)
        ) {
            return res.status(400).json({
                success: false,
                message: "Published stories require at least 10 words and a maximum of 50,000 characters."
            });
        }

        // Validate cover image

        if (
            coverImage &&
            (
                coverImage.length > 1400000 ||
                !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(coverImage)
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid or oversized cover image."
            });
        }

        // Validate author ID

        if (!mongoose.isValidObjectId(authorId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid author ID."
            });
        }

        // Find author in MongoDB

        const author = await User.findById(authorId);

        if (!author) {
            return res.status(404).json({
                success: false,
                message: "Author account not found."
            });
        }

        const now = new Date();

        // Prepare blog document

       
        const blogData = {
             title: cleanTitle,
             category,
             description: cleanDescription,
             content: cleanContent,
             coverImage,
             authorId: author._id,
             author: author.fullName,
             status,
             words,
             readTime: `${Math.ceil(words / 200)} min read`,
             theme: themes[category],
               updated: new Date().toISOString().slice(0, 10)
        };

    

        // Update existing draft

        if (draftId) {

            if (!mongoose.isValidObjectId(draftId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid draft ID."
                });
            }

            const updatedBlog = await Blog.findOneAndUpdate(
                {
                    _id: draftId,
                    authorId: author._id,
                    status: "Draft"
                },
                {
                    $set: blogData
                },
                {
                    returnDocument: "after",
                    runValidators: true
                }
            );

            if (!updatedBlog) {
                return res.status(404).json({
                    success: false,
                    message: "Saved draft not found."
                });
            }

            return res.status(200).json({
                success: true,
                message: status === "Draft"
                    ? "Draft updated successfully."
                    : "Blog published successfully.",
                blog: updatedBlog
            });
        }

        // Create new blog in MongoDB

        const newBlog = await Blog.create(blogData);

        return res.status(201).json({
            success: true,
            message: status === "Draft"
                ? "Draft saved successfully."
                : "Blog published successfully.",
            blog: newBlog
        });

    } catch (error) {
        next(error);
    }
};

// ==================================
// Get All Published Blogs
// GET /api/blogs
// ==================================

const getBlogs = async (req, res, next) => {
    try {
        const { category, search } = req.query;

        if (
            (category !== undefined &&
                typeof category !== "string") ||
            (search !== undefined &&
                typeof search !== "string")
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid search parameters."
            });
        }

        if (
            category &&
            category !== "All" &&
            !categories.includes(category)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid category."
            });
        }

        const filter = {
            status: "Published"
        };

        if (category && category !== "All") {
            filter.category = category;
        }

        if (search && search.trim()) {
            const escapedSearch = search
                .trim()
                .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

            const searchRegex = new RegExp(
                escapedSearch,
                "i"
            );

            filter.$or = [
                { title: searchRegex },
                { description: searchRegex },
                { category: searchRegex },
                { author: searchRegex }
            ];
        }

        // Fetch blogs from MongoDB

        const results = await Blog.find(filter)
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: results.length,
            blogs: results
        });

    } catch (error) {
        next(error);
    }
};

// ==================================
// Get Individual Published Blog
// GET /api/blogs/:id
// ==================================

const getBlogById = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(404).json({
                success: false,
                message: "Blog not found."
            });
        }

        const blog = await Blog.findOne({
            _id: id,
            status: "Published"
        });

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found."
            });
        }

        return res.status(200).json({
            success: true,
            blog
        });

    } catch (error) {
        next(error);
    }
};

// ==================================
// Get Author Blogs
// GET /api/blogs/author/:authorId
// ==================================

const getAuthorBlogs = async (req, res, next) => {
    try {
        const { authorId } = req.params;

        if (!mongoose.isValidObjectId(authorId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid author ID."
            });
        }

        // Find author

        const author = await User.findById(authorId);

        if (!author) {
            return res.status(404).json({
                success: false,
                message: "Author not found. Please sign in again."
            });
        }

        // Fetch author's stories

        const results = await Blog.find({
            authorId: author._id
        }).sort({ updatedAt: -1 });

        return res.status(200).json({
            success: true,
            count: results.length,
            blogs: results
        });

    } catch (error) {
        next(error);
    }
};

// ==================================
// Export Controllers
// ==================================

// ==================================
// Delete Blog
// DELETE /api/blogs/:id
// ==================================

const deleteBlog = async (req, res, next) => {
    try {
        const { id } = req.params;

        // Validate Blog ID

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid blog ID."
            });
        }

        // Delete only if the logged-in user owns the blog

        const deletedBlog = await Blog.findOneAndDelete({
            _id: id,
            authorId: req.user._id
        });

        if (!deletedBlog) {
            return res.status(404).json({
                success: false,
                message: "Story not found or you are not authorized to delete it."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Story deleted successfully."
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    createBlog,
    getBlogs,
    getBlogById,
    getAuthorBlogs,
    deleteBlog
};

    

