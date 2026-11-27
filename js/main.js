
// =================================
// InkSpace — Homepage Functionality
// =================================

// Temporary blog data

const blogs = [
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

// Load locally published articles

try {
    const savedStories = JSON.parse(
        localStorage.getItem("inkspace_stories") || "[]"
    );

    if (Array.isArray(savedStories)) {
        const publishedStories = savedStories
            .filter((story) => story.status === "Published")
            .map((story) => ({
                ...story,
                readTime: `${Math.ceil(story.words / 200)} min read`,
                content: String(story.content || "").split("\n")
            }));

        blogs.unshift(...publishedStories);
    }

} catch (error) {
    console.warn("Unable to load published stories.");
}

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

// DOM Elements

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

// Create a Blog Card


function createBlogCard(blog) {
    const article = document.createElement("article");
    article.className = "blog-card";

    const art = document.createElement("div");
    art.className = "card-art";

    const allowedThemes = [
        "art-sage",
        "art-blue",
        "art-sand",
        "art-rose",
        "art-lavender",
        "art-moss"
    ];

    art.classList.add(
        allowedThemes.includes(blog.theme)
            ? blog.theme
            : "art-sage"
    );

    if (
        typeof blog.coverImage === "string" &&
        /^data:image\/(jpeg|png|webp);base64,/.test(blog.coverImage)
    ) {
        const image = document.createElement("img");

        image.src = blog.coverImage;
        image.alt = "Cover for " + blog.title;
        image.className = "blog-cover-image";
        image.loading = "lazy";

        art.appendChild(image);
    } else {
        const symbol = document.createElement("span");
        symbol.textContent = "✦";
        art.appendChild(symbol);
    }

    const content = document.createElement("div");
    content.className = "card-content";

    const category = document.createElement("span");
    category.className = "card-category";
    category.textContent = blog.category;

    const title = document.createElement("h3");
    title.textContent = blog.title;

    const description = document.createElement("p");
    description.textContent = blog.description;

    const footer = document.createElement("div");
    footer.className = "card-footer";

    const readTime = document.createElement("small");
    readTime.textContent = blog.readTime;

    const button = document.createElement("button");

    button.className = "read-button";
    button.dataset.id = String(blog.id);
    button.textContent = "Read story ↗";

    button.setAttribute(
        "aria-label",
        `Read ${blog.title}`
    );

    footer.append(readTime, button);

    content.append(
        category,
        title,
        description,
        footer
    );

    article.append(art, content);

    return article;
}

// Render Blogs

function renderBlogs() {
    const searchTerm = searchInput.value.trim().toLowerCase();

    const filteredBlogs = blogs.filter((blog) => {
        const matchesCategory =
            activeCategory === "All" ||
            blog.category === activeCategory;

        const searchableText = [
            blog.title,
            blog.description,
            blog.category,
            blog.author
        ].join(" ").toLowerCase();

        const matchesSearch = searchableText.includes(searchTerm);

        return matchesCategory && matchesSearch;
    });

    blogGrid.replaceChildren();

    filteredBlogs.forEach((blog) => {
        blogGrid.appendChild(createBlogCard(blog));
    });

    const count = filteredBlogs.length;

    resultCount.textContent =
        `${count} ${count === 1 ? "story" : "stories"} found`;

    emptyState.hidden = count !== 0;
}

// Category Filtering

function setCategory(category) {
    activeCategory = category;

    document.querySelectorAll(".filter-btn").forEach((button) => {
        const isActive = button.dataset.category === category;

        button.classList.toggle("active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
    });

    renderBlogs();
}

categoryFilters.addEventListener("click", (event) => {
    const button = event.target.closest(".filter-btn");

    if (!button) return;

    setCategory(button.dataset.category);
});

// Live Search

searchInput.addEventListener("input", renderBlogs);

// Reset Filters

document.getElementById("resetFilters").addEventListener("click", () => {
    searchInput.value = "";
    setCategory("All");
});

// Article Preview

function openArticle(blog) {
    articleContent.replaceChildren();

    const category = document.createElement("span");
    category.className = "eyebrow";
    category.textContent = blog.category.toUpperCase();

    const title = document.createElement("h2");
    title.textContent = blog.title;

    const metadata = document.createElement("p");
    metadata.textContent = `${blog.author} · ${blog.readTime}`;

    articleContent.append(category, title, metadata);

    blog.content.forEach((text) => {
        const paragraph = document.createElement("p");
        paragraph.textContent = text;
        articleContent.appendChild(paragraph);
    });

    articleDialog.setAttribute("aria-label", blog.title);
    articleDialog.showModal();
    document.body.style.overflow = "hidden";
}

blogGrid.addEventListener("click", (event) => {
    const button = event.target.closest(".read-button");

    if (!button) return;

    const blogId = button.dataset.id;

const blog = blogs.find(
    (item) => String(item.id) === blogId
);

    if (blog) {
        openArticle(blog);
    }
});

document.getElementById("featuredRead").addEventListener("click", () => {
    openArticle(featuredBlog);
});

document.getElementById("closeDialog").addEventListener("click", () => {
    articleDialog.close();
});

articleDialog.addEventListener("click", (event) => {
    if (event.target === articleDialog) {
        articleDialog.close();
    }
});

articleDialog.addEventListener("close", () => {
    document.body.style.overflow = "";
});

// Mobile Navigation

function closeMenu() {
    navMenu.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.textContent = "☰";
}

menuToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("open");

    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.textContent = isOpen ? "×" : "☰";
});

navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        closeMenu();
    }
});

// Dynamic Copyright Year

document.getElementById("currentYear").textContent =
    new Date().getFullYear();

// Initial Render

renderBlogs();
