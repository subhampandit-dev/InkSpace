
// ==================================
// InkSpace — Blog Controller
// Module 02: Backend Development
// ==================================

const { randomUUID } = require("node:crypto");
const { blogs, users } = require("../data/store");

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

// Count Words

function countWords(text) {
    const cleaned = text
        .replace(/[*#>`]/g, "")
        .trim();

    return cleaned
        ? cleaned.split(/\s+/).length
        : 0;
}

// Create Blog
// POST /api/blogs

const createBlog = (req, res, next) => {
    try {
        const {
            title,
            category,
            description,
            content,
            authorId,
            coverImage = "",
            status = "Published"
        } = req.body || {};

        // Validate input types

        if (
            typeof title !== "string" ||
            typeof category !== "string" ||
            typeof description !== "string" ||
            typeof content !== "string" ||
            typeof authorId !== "string" ||
            typeof coverImage !== "string"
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

        if (!cleanTitle || cleanTitle.length > 120) {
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

        // Validate article content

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

        // Find author
        // Temporary demo identity until Module 05

        const author = users.find(
            (user) => user.id === authorId
        );

        if (!author) {
            return res.status(404).json({
                success: false,
                message: "Author account not found."
            });
        }

        const now = new Date().toISOString();

        const newBlog = {
            id: randomUUID(),
            title: cleanTitle,
            category,
            description: cleanDescription,
            content: cleanContent,
            coverImage,
            authorId: author.id,
            author: author.fullName,
            status,
            words,
            readTime: `${Math.ceil(words / 200)} min read`,
            theme: themes[category],
            updated: now.slice(0, 10),
            createdAt: now,
            updatedAt: now
        };

        const draftId = req.body.draftId;      
        if (draftId) {
            const index = blogs.findIndex(function (blog) {
                return blog.id === draftId &&
                    blog.authorId === author.id &&
                    blog.status === "Draft";
            });

            if (index === -1) {
                return res.status(404).json({
                    success: false,
                    message: "Saved draft not found."
                });
            }

            newBlog.id = blogs[index].id;
            newBlog.createdAt = blogs[index].createdAt;

            blogs[index] = newBlog;

        } else {
            blogs.unshift(newBlog);
        }
        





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

// Get All Published Blogs
// GET /api/blogs

const getBlogs = (req, res, next) => {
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

        let results = blogs.filter(
            (blog) => blog.status === "Published"
        );

        if (category && category !== "All") {
            results = results.filter(
                (blog) => blog.category === category
            );
        }

        if (search) {
            const query = search.trim().toLowerCase();

            results = results.filter((blog) => {
                const text = [
                    blog.title,
                    blog.description,
                    blog.category,
                    blog.author
                ].join(" ").toLowerCase();

                return text.includes(query);
            });
        }

        return res.status(200).json({
            success: true,
            count: results.length,
            blogs: results
        });

    } catch (error) {
        next(error);
    }
};

// Get Individual Published Blog
// GET /api/blogs/:id

const getBlogById = (req, res, next) => {
    try {
        const blog = blogs.find(
            (item) =>
                item.id === req.params.id &&
                item.status === "Published"
        );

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

// Get stories belonging to a demo writer

const getAuthorBlogs = function (req, res, next) {
    try {
        const authorId = req.params.authorId;

        const author = users.find(function (user) {
            return user.id === authorId;
        });

        if (!author) {
            return res.status(404).json({
                success: false,
                message: "Author not found. Please sign in again."
            });
        }

        const results = blogs.filter(function (blog) {
            return blog.authorId === authorId;
        });

        return res.status(200).json({
            success: true,
            count: results.length,
            blogs: results
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    createBlog,
    getBlogs,
    getBlogById,
    getAuthorBlogs
};
