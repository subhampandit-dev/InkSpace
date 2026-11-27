// ==================================
// InkSpace - Homepage Functionality
// Module 02: Backend Integration
// ==================================

// Editorial sample stories

const sampleBlogs = [
    {
        id: 1,
        title: "The beauty of doing less.",
        category: "Lifestyle",
        description:
            "Discover how simplifying your daily life can create more room for the things that matter.",
        author: "InkSpace Editorial",
        readTime: "5 min read",
        theme: "art-sage",
        content: [
            "In a world that celebrates being busy, doing less can feel like a radical choice.",
            "Simplifying your life is not about giving everything up. It is about making intentional choices and giving your attention to what truly matters.",
            "Start small. Create moments of silence, remove unnecessary commitments, and appreciate the ordinary details of your day."
        ]
    },
    {
        id: 2,
        title: "Building a more human internet.",
        category: "Technology",
        description:
            "Exploring the intersection of technology, creativity, and meaningful human connection.",
        author: "InkSpace Editorial",
        readTime: "7 min read",
        theme: "art-blue",
        content: [
            "Technology should bring people together rather than simply compete for their attention.",
            "Developers have an opportunity to create experiences that respect privacy, accessibility, and human well-being.",
            "A more human internet begins with designing for people, not just metrics."
        ]
    },
    {
        id: 3,
        title: "Why simplicity is powerful.",
        category: "Design",
        description:
            "A closer look at minimalism and the timeless principles behind thoughtful design.",
        author: "InkSpace Editorial",
        readTime: "4 min read",
        theme: "art-sand",
        content: [
            "Great design is often defined by what has been removed rather than what has been added.",
            "Clear typography, generous spacing, and intentional colors help people focus on the important information.",
            "Simplicity requires thoughtful decisions. Every element should have a purpose."
        ]
    },
    {
        id: 4,
        title: "Creating without burning out.",
        category: "Productivity",
        description:
            "Build sustainable creative habits that help you stay inspired without exhausting yourself.",
        author: "InkSpace Editorial",
        readTime: "6 min read",
        theme: "art-rose",
        content: [
            "Creativity is not an endless resource. It requires rest, curiosity, and room to experiment.",
            "Set realistic goals and build routines that allow you to make steady progress.",
            "A sustainable creative practice values consistency over intensity."
        ]
    },
    {
        id: 5,
        title: "The joy of getting lost.",
        category: "Travel",
        description:
            "Sometimes the most memorable journeys begin when we leave the itinerary behind.",
        author: "InkSpace Editorial",
        readTime: "5 min read",
        theme: "art-lavender",
        content: [
            "Travel invites us to experience the unfamiliar with curiosity and an open mind.",
            "Beyond popular destinations, meaningful experiences often come from unexpected conversations and quiet discoveries.",
            "Leave room for spontaneity while keeping your journey safe and thoughtful."
        ]
    },
    {
        id: 6,
        title: "Small habits, meaningful change.",
        category: "Productivity",
        description:
            "Why consistent little actions can make a lasting difference in the way we live and work.",
        author: "InkSpace Editorial",
        readTime: "8 min read",
        theme: "art-moss",
        content: [
            "Meaningful change rarely happens overnight. It grows through repeated, manageable actions.",
            "Choose one small habit that supports your goals and make it easy to repeat.",
            "Over time, consistency can turn simple actions into lasting improvements."
        ]
    }
];

// Combined editorial and backend stories

let blogs = [...sampleBlogs];

let backendStatus = "loading";
let isOpeningArticle = false;

// ==================================
// Featured Story
// ==================================

const featuredBlog = {
    title: "Finding clarity in a world that never stops.",
    category: "Lifestyle",
    author: "InkSpace Editorial",
    readTime: "6 min read",
    content: [
        "Modern life moves quickly. Between notifications, commitments, and endless information, finding moments of clarity can be difficult.",
        "Slowing down begins with noticing where your attention goes. Make time for activities that encourage reflection, such as reading, walking, or writing.",
        "Clarity does not require a perfect life. It requires enough space to understand what matters to you."
    ]
};

// ==================================
// DOM Elements
// ==================================

const blogGrid = document.getElementById("blogGrid");

const searchInput = document.getElementById("searchInput");

const categoryFilters = document.getElementById("categoryFilters");

const resultCount = document.getElementById("resultCount");

const emptyState = document.getElementById("emptyState");

const articleDialog = document.getElementById("articleDialog");

const articleContent = document.getElementById("articleContent");

const menuToggle = document.getElementById("menuToggle");

const navMenu = document.getElementById("navMenu");

let activeCategory = "All";

// ==================================
// Theme Configuration
// ==================================

const allowedThemes = [
    "art-sage",
    "art-blue",
    "art-sand",
    "art-rose",
    "art-lavender",
    "art-moss"
];

// ==================================
// Cover Image Validation
// ==================================

function isValidCover(image) {
    return (
        typeof image === "string" &&
        /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(image)
    );
}

// ==================================
// Normalize Backend Blog Data
// ==================================

function normalizeBlog(blog) {

    const content = Array.isArray(blog.content)
        ? blog.content.map(String)
        : String(blog.content || "").split("\n");

    const words = Number(blog.words);

    const readingTime = Number.isFinite(words)
        ? Math.ceil(Math.max(0, words) / 200)
        : Math.ceil(
            content.join(" ").trim().split(/\s+/).filter(Boolean).length / 200
        );

    return {
        id: blog.id,

        title: String(blog.title || "Untitled story"),

        category: String(blog.category || "Other"),

        description: String(blog.description || ""),

        author: String(blog.author || "InkSpace Writer"),

        readTime: blog.readTime || readingTime + " min read",

        theme: allowedThemes.includes(blog.theme)
            ? blog.theme
            : "art-sage",

        coverImage: isValidCover(blog.coverImage)
            ? blog.coverImage
            : "",

        content: content,

        status: blog.status,

        fromBackend: true
    };
}

// ==================================
// Create a Blog Card
// ==================================

function createBlogCard(blog) {

    const article = document.createElement("article");

    article.className = "blog-card";

    const art = document.createElement("div");

    art.className = "card-art";

    art.classList.add(
        allowedThemes.includes(blog.theme)
            ? blog.theme
            : "art-sage"
    );

    // Blog cover image

    if (isValidCover(blog.coverImage)) {

        const image = document.createElement("img");

        image.src = blog.coverImage;

        image.alt = "Cover for " + blog.title;

        image.className = "blog-cover-image";

        image.loading = "lazy";

        image.addEventListener("error", function () {

            const symbol = document.createElement("span");

            symbol.textContent = "✦";

            art.replaceChildren(symbol);

        }, { once: true });

        art.appendChild(image);

    } else {

        const symbol = document.createElement("span");

        symbol.textContent = "✦";

        art.appendChild(symbol);
    }

    // Card content

    const content = document.createElement("div");

    content.className = "card-content";

    const category = document.createElement("span");

    category.className = "card-category";

    category.textContent = blog.category;

    const title = document.createElement("h3");

    title.textContent = blog.title;

    const description = document.createElement("p");

    description.textContent = blog.description;

    // Card footer

    const footer = document.createElement("div");

    footer.className = "card-footer";

    const readTime = document.createElement("small");

    readTime.textContent = blog.readTime;

    const button = document.createElement("button");

    button.type = "button";

    button.className = "read-button";

    button.dataset.id = String(blog.id);

    button.textContent = "Read story ↗";

    button.setAttribute(
        "aria-label",
        "Read " + blog.title
    );

    footer.append(
        readTime,
        button
    );

    content.append(
        category,
        title,
        description,
        footer
    );

    article.append(
        art,
        content
    );

    return article;
}

// ==================================
// Render Blogs
// ==================================

function renderBlogs() {

    const searchTerm =
        searchInput.value.trim().toLowerCase();

    const filteredBlogs = blogs.filter(function (blog) {

        const matchesCategory =
            activeCategory === "All" ||
            blog.category === activeCategory;

        const searchableText = [
            blog.title,
            blog.description,
            blog.category,
            blog.author
        ].join(" ").toLowerCase();

        const matchesSearch =
            searchableText.includes(searchTerm);

        return matchesCategory && matchesSearch;
    });

    blogGrid.replaceChildren();

    const fragment = document.createDocumentFragment();

    filteredBlogs.forEach(function (blog) {

        fragment.appendChild(
            createBlogCard(blog)
        );
    });

    blogGrid.appendChild(fragment);

    const count = filteredBlogs.length;

    let message =
        count +
        (count === 1 ? " story" : " stories") +
        " found";

    if (backendStatus === "loading") {

        message += " · Loading latest stories...";

    } else if (backendStatus === "offline") {

        message += " · Server unavailable, showing sample stories";
    }

    resultCount.textContent = message;

    emptyState.hidden = count !== 0;
}

// ==================================
// Load Blogs from Backend
// ==================================

async function loadBackendBlogs() {

    backendStatus = "loading";

    renderBlogs();

    try {

        const response = await InkSpaceAPI.getBlogs();

        if (!Array.isArray(response.blogs)) {
            throw new Error("Invalid blog response.");
        }

        const publishedBlogs = response.blogs
            .filter(function (blog) {
                return blog &&
                    blog.id &&
                    blog.status === "Published";
            })
            .map(normalizeBlog);

        // Avoid duplicate server articles

        const seenIds = new Set();

        const uniqueBlogs = publishedBlogs.filter(
            function (blog) {

                const id = String(blog.id);

                if (seenIds.has(id)) {
                    return false;
                }

                seenIds.add(id);

                return true;
            }
        );

        // Display newly published blogs first

        blogs = [
            ...uniqueBlogs,
            ...sampleBlogs
        ];

        backendStatus = "connected";

        updateCategoryFilters();

        renderBlogs();

    } catch (error) {

        backendStatus = "offline";

        blogs = [...sampleBlogs];

        renderBlogs();

        console.warn(
            "Unable to load backend stories:",
            error.message
        );
    }
}

// ==================================
// Dynamic Category Filters
// ==================================

function updateCategoryFilters() {

    const existingCategories = new Set();

    categoryFilters
        .querySelectorAll(".filter-btn")
        .forEach(function (button) {

            existingCategories.add(
                button.dataset.category
            );
        });

    blogs.forEach(function (blog) {

        if (existingCategories.has(blog.category)) {
            return;
        }

        const button = document.createElement("button");

        button.type = "button";

        button.className = "filter-btn";

        button.dataset.category = blog.category;

        button.textContent = blog.category;

        button.setAttribute(
            "aria-pressed",
            "false"
        );

        categoryFilters.appendChild(button);

        existingCategories.add(blog.category);
    });
}

// ==================================
// Category Filtering
// ==================================

function setCategory(category) {

    activeCategory = category;

    categoryFilters
        .querySelectorAll(".filter-btn")
        .forEach(function (button) {

            const isActive =
                button.dataset.category === category;

            button.classList.toggle(
                "active",
                isActive
            );

            button.setAttribute(
                "aria-pressed",
                String(isActive)
            );
        });

    renderBlogs();
}

categoryFilters.addEventListener(
    "click",
    function (event) {

        const button =
            event.target.closest(".filter-btn");

        if (!button) return;

        setCategory(button.dataset.category);
    }
);

// ==================================
// Live Search
// ==================================

searchInput.addEventListener(
    "input",
    renderBlogs
);

// ==================================
// Reset Filters
// ==================================

document.getElementById("resetFilters")
    .addEventListener("click", function () {

        searchInput.value = "";

        setCategory("All");
    });

// ==================================
// Safe Inline Markdown Rendering
// ==================================

function appendFormattedText(element, text) {

    const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;

    const parts = text.split(pattern);

    parts.forEach(function (part) {

        if (
            part.startsWith("**") &&
            part.endsWith("**")
        ) {

            const strong =
                document.createElement("strong");

            strong.textContent =
                part.slice(2, -2);

            element.appendChild(strong);

        } else if (
            part.startsWith("*") &&
            part.endsWith("*")
        ) {

            const em =
                document.createElement("em");

            em.textContent =
                part.slice(1, -1);

            element.appendChild(em);

        } else {

            element.appendChild(
                document.createTextNode(part)
            );
        }
    });
}

// ==================================
// Render Article Content
// ==================================

function renderArticleBody(lines, container) {

    let currentList = null;

    lines.forEach(function (rawLine) {

        const line = String(rawLine).trim();

        if (line.startsWith("- ")) {

            if (!currentList) {

                currentList =
                    document.createElement("ul");

                container.appendChild(currentList);
            }

            const item =
                document.createElement("li");

            appendFormattedText(
                item,
                line.slice(2)
            );

            currentList.appendChild(item);

            return;
        }

        currentList = null;

        if (!line) return;

        let element;

        let value = line;

        if (line.startsWith("## ")) {

            element = document.createElement("h4");

            value = line.slice(3);

        } else if (line.startsWith("# ")) {

            element = document.createElement("h3");

            value = line.slice(2);

        } else if (line.startsWith("> ")) {

            element = document.createElement("blockquote");

            value = line.slice(2);

        } else if (line === "---") {

            container.appendChild(
                document.createElement("hr")
            );

            return;

        } else {

            element = document.createElement("p");
        }

        appendFormattedText(
            element,
            value
        );

        container.appendChild(element);
    });
}

// ==================================
// Article Preview
// ==================================

function openArticle(blog) {

    if (articleDialog.open) return;

    articleContent.replaceChildren();

    // Article cover

    if (isValidCover(blog.coverImage)) {

        const image = document.createElement("img");

        image.src = blog.coverImage;

        image.alt = "Cover for " + blog.title;

        image.className = "article-cover-image";

        image.style.width = "100%";

        image.style.maxHeight = "320px";

        image.style.objectFit = "cover";

        image.style.borderRadius = "12px";

        image.style.marginBottom = "24px";

        image.addEventListener("error", function () {
            image.remove();
        }, { once: true });

        articleContent.appendChild(image);
    }

    // Article category

    const category = document.createElement("span");

    category.className = "eyebrow";

    category.textContent =
        String(blog.category || "Other").toUpperCase();

    // Article title

    const title = document.createElement("h2");

    title.textContent = blog.title;

    // Article metadata

    const metadata = document.createElement("p");

    metadata.textContent =
        blog.author + " · " + blog.readTime;

    articleContent.append(
        category,
        title,
        metadata
    );

    // Article body

    const lines = Array.isArray(blog.content)
        ? blog.content
        : String(blog.content || "").split("\n");

    renderArticleBody(
        lines,
        articleContent
    );

    articleDialog.setAttribute(
        "aria-label",
        blog.title
    );

    articleDialog.showModal();

    document.body.style.overflow = "hidden";
}

// ==================================
// Read Story - Backend Integration
// ==================================

blogGrid.addEventListener(
    "click",
    async function (event) {

        const button =
            event.target.closest(".read-button");

        if (!button || isOpeningArticle) return;

        const blogId = button.dataset.id;

        const blog = blogs.find(function (item) {

            return String(item.id) === blogId;
        });

        if (!blog) return;

        // Open editorial stories directly

        if (!blog.fromBackend) {

            openArticle(blog);

            return;
        }

        // Retrieve backend article

        isOpeningArticle = true;

        button.disabled = true;

        const originalText = button.textContent;

        button.textContent = "Loading...";

        try {

            const response =
                await InkSpaceAPI.getBlogById(blogId);

            if (!response.blog) {
                throw new Error("Story not found.");
            }

            const backendBlog =
                normalizeBlog(response.blog);

            openArticle(backendBlog);

        } catch (error) {

            alert(
                error.message ||
                "Unable to open this story."
            );

        } finally {

            isOpeningArticle = false;

            button.disabled = false;

            button.textContent = originalText;
        }
    }
);

// ==================================
// Featured Story
// ==================================

document.getElementById("featuredRead")
    .addEventListener("click", function () {

        if (!isOpeningArticle) {
            openArticle(featuredBlog);
        }
    });

// ==================================
// Close Article Dialog
// ==================================

document.getElementById("closeDialog")
    .addEventListener("click", function () {

        articleDialog.close();
    });

articleDialog.addEventListener(
    "click",
    function (event) {

        if (event.target === articleDialog) {

            articleDialog.close();
        }
    }
);

articleDialog.addEventListener(
    "close",
    function () {

        document.body.style.overflow = "";
    }
);

// ==================================
// Mobile Navigation
// ==================================

function closeMenu() {

    navMenu.classList.remove("open");

    menuToggle.setAttribute(
        "aria-expanded",
        "false"
    );

    menuToggle.textContent = "☰";
}

menuToggle.addEventListener(
    "click",
    function () {

        const isOpen =
            navMenu.classList.toggle("open");

        menuToggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

        menuToggle.textContent =
            isOpen ? "×" : "☰";
    }
);

navMenu.querySelectorAll("a")
    .forEach(function (link) {

        link.addEventListener(
            "click",
            closeMenu
        );
    });

document.addEventListener(
    "keydown",
    function (event) {

        if (event.key === "Escape") {

            closeMenu();
        }
    }
);

// ==================================
// Dynamic Copyright Year
// ==================================

document.getElementById("currentYear").textContent =
    new Date().getFullYear();

// ==================================
// Initialize Homepage
// ==================================

loadBackendBlogs();