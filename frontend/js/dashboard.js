// ==================================
// InkSpace - Writer Dashboard
// Module 02: Backend Integration
// ==================================

// Backend story collection

let stories = [];

const currentUser = InkSpaceSession.get();

let loadingStatus = "loading";

// ==================================
// DOM References
// ==================================

const tableBody = document.getElementById("storiesTableBody");
const searchInput = document.getElementById("dashboardSearch");
const storyTabs = document.getElementById("storyTabs");
const storyCount = document.getElementById("storyCount");
const emptyState = document.getElementById("dashboardEmpty");

const sidebar = document.getElementById("sidebar");
const sidebarToggle = document.getElementById("sidebarToggle");
const sidebarOverlay = document.getElementById("sidebarOverlay");

const storyDialog = document.getElementById("storyDialog");
const dialogContent = document.getElementById("storyDialogContent");

let activeFilter = "All";
let toastTimer;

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
// Normalize Backend Story Data
// ==================================

function normalizeStory(story) {

    const words = Number(story.words);

    return {
        id: story.id,

        title: String(story.title || "Untitled story"),

        category: String(story.category || "Other"),

        status: story.status === "Published"
            ? "Published"
            : "Draft",

        updated:
            story.updated ||
            story.updatedAt ||
            story.createdAt ||
            "",

        words: Number.isFinite(words)
            ? Math.max(0, words)
            : 0,

        theme: allowedThemes.includes(story.theme)
            ? story.theme
            : "art-sage",

        description: String(story.description || ""),

        content: String(story.content || ""),

        coverImage: String(story.coverImage || ""),

        author: String(story.author || "Writer"),

        authorId: story.authorId
    };
}

// ==================================
// Update Dashboard Statistics
// ==================================

function updateStatistics() {

    const published = stories.filter(function (story) {
        return story.status === "Published";
    }).length;

    const drafts = stories.filter(function (story) {
        return story.status === "Draft";
    }).length;

    const totalWords = stories.reduce(
        function (total, story) {
            return total + story.words;
        },
        0
    );

    document.getElementById("totalStories").textContent =
        String(stories.length).padStart(2, "0");

    document.getElementById("publishedStories").textContent =
        String(published).padStart(2, "0");

    document.getElementById("draftStories").textContent =
        String(drafts).padStart(2, "0");

    document.getElementById("totalWords").textContent =
        totalWords.toLocaleString("en-IN");
}

// ==================================
// Date Formatting
// ==================================

function formatDate(date) {

    if (!date) return "Not available";

    const dateString = String(date);

    const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(dateString)
        ? new Date(dateString + "T00:00:00")
        : new Date(dateString);

    if (Number.isNaN(parsedDate.getTime())) {
        return "Not available";
    }

    return parsedDate.toLocaleDateString(
        "en-GB",
        {
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );
}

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
// Create Table Cell
// ==================================

function createCell(text) {

    const cell = document.createElement("td");

    cell.textContent = text;

    return cell;
}

// ==================================
// Create Story Row
// ==================================

function createStoryRow(story) {

    const row = document.createElement("tr");

    // Story title and category

    const titleCell = document.createElement("td");

    const storyInfo = document.createElement("div");

    storyInfo.className = "story-info";

    const thumbnail = document.createElement("div");

    thumbnail.className =
        "story-thumbnail " + story.theme;

    thumbnail.setAttribute(
        "aria-hidden",
        "true"
    );

    // Display cover image if available

    if (isValidCover(story.coverImage)) {

        const image = document.createElement("img");

        image.src = story.coverImage;

        image.alt = "";

        image.loading = "lazy";

        image.style.width = "100%";

        image.style.height = "100%";

        image.style.objectFit = "cover";

        image.style.borderRadius = "inherit";

        image.addEventListener("error", function () {

            thumbnail.replaceChildren();

            thumbnail.textContent = "✦";

        }, { once: true });

        thumbnail.appendChild(image);

    } else {

        thumbnail.textContent = "✦";
    }

    const details = document.createElement("div");

    const title = document.createElement("strong");

    title.textContent = story.title;

    const category = document.createElement("small");

    category.textContent = story.category;

    details.append(
        title,
        category
    );

    storyInfo.append(
        thumbnail,
        details
    );

    titleCell.appendChild(storyInfo);

    // ==================================
    // Story Status
    // ==================================

    const statusCell = document.createElement("td");

    const status = document.createElement("span");

    status.className = story.status === "Published"
        ? "story-status status-published"
        : "story-status status-draft";

    status.textContent = story.status;

    statusCell.appendChild(status);

    // ==================================
    // Story Actions
    // ==================================

    const actionsCell = document.createElement("td");

    const actions = document.createElement("div");

    actions.className = "story-actions";

    // View button

    const viewButton = document.createElement("button");

    viewButton.type = "button";

    viewButton.className = "action-btn";

    viewButton.textContent = "View";

    viewButton.dataset.action = "view";

    viewButton.dataset.id = String(story.id);

    viewButton.setAttribute(
        "aria-label",
        "View " + story.title
    );

    // Edit button

    const editButton = document.createElement("button");

    editButton.type = "button";

    editButton.className = "action-btn";

    editButton.textContent = "Edit";

    editButton.dataset.action = "edit";

    editButton.dataset.id = String(story.id);

    editButton.setAttribute(
        "aria-label",
        "Edit " + story.title
    );

    actions.append(
        viewButton,
        editButton
    );

    actionsCell.appendChild(actions);

    // Complete table row

    row.append(
        titleCell,
        statusCell,
        createCell(formatDate(story.updated)),
        createCell(story.words.toLocaleString("en-IN")),
        actionsCell
    );

    return row;
}

// ==================================
// Render Stories
// ==================================

function renderStories() {

    const query =
        searchInput.value.trim().toLowerCase();

    const filteredStories = stories.filter(function (story) {

        const matchesStatus =
            activeFilter === "All" ||
            story.status === activeFilter;

        const searchableText = [
            story.title,
            story.category,
            story.description
        ].join(" ").toLowerCase();

        return matchesStatus &&
            searchableText.includes(query);
    });

    tableBody.replaceChildren();

    const fragment = document.createDocumentFragment();

    filteredStories.forEach(function (story) {

        fragment.appendChild(
            createStoryRow(story)
        );
    });

    tableBody.appendChild(fragment);

    const count = filteredStories.length;

    const tableWrapper =
        document.querySelector(".table-wrapper");

    // Loading state

    if (loadingStatus === "loading") {

        storyCount.textContent = "Loading stories...";

        emptyState.hidden = true;

        if (tableWrapper) {
            tableWrapper.hidden = true;
        }

        return;
    }

    // Error state

    if (loadingStatus === "error") {

        storyCount.textContent = "Unable to load stories";

        emptyState.hidden = true;

        if (tableWrapper) {
            tableWrapper.hidden = true;
        }

        return;
    }

    // Loaded state

    storyCount.textContent =
        count + (count === 1 ? " story" : " stories");

    emptyState.hidden = count !== 0;

    if (tableWrapper) {
        tableWrapper.hidden = count === 0;
    }
}

// ==================================
// Status Filtering
// ==================================

function setFilter(filter) {

    activeFilter = filter;

    document.querySelectorAll(".story-tab")
        .forEach(function (button) {

            const isActive =
                button.dataset.filter === filter;

            button.classList.toggle(
                "active",
                isActive
            );

            button.setAttribute(
                "aria-pressed",
                String(isActive)
            );
        });

    renderStories();
}

storyTabs.addEventListener("click", function (event) {

    const button = event.target.closest(".story-tab");

    if (!button) return;

    setFilter(button.dataset.filter);

    updateSidebarSelection(button.dataset.filter);
});

// ==================================
// Search Functionality
// ==================================

searchInput.addEventListener(
    "input",
    renderStories
);

document.getElementById("clearSearch")
    .addEventListener("click", function () {

        searchInput.value = "";

        setFilter("All");

        updateSidebarSelection("All");
    });

// ==================================
// Notifications
// ==================================

function showToast(message) {

    const toast = document.getElementById("dashboardToast");

    clearTimeout(toastTimer);

    toast.textContent = message;

    toast.hidden = false;

    toastTimer = setTimeout(function () {

        toast.hidden = true;

    }, 3500);
}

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

            strong.textContent = part.slice(2, -2);

            element.appendChild(strong);

        } else if (
            part.startsWith("*") &&
            part.endsWith("*")
        ) {

            const em =
                document.createElement("em");

            em.textContent = part.slice(1, -1);

            element.appendChild(em);

        } else {

            element.appendChild(
                document.createTextNode(part)
            );
        }
    });
}

// ==================================
// Render Story Content
// ==================================

function renderMarkdown(text, container) {

    const lines = text.split("\n");

    let currentList = null;

    lines.forEach(function (rawLine) {

        const line = rawLine.trim();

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
// Story Details
// ==================================

function viewStory(story) {

    if (storyDialog.open) return;

    dialogContent.replaceChildren();

    // Cover image

    if (isValidCover(story.coverImage)) {

        const image = document.createElement("img");

        image.src = story.coverImage;

        image.alt = "Cover for " + story.title;

        image.style.width = "100%";

        image.style.maxHeight = "280px";

        image.style.objectFit = "cover";

        image.style.borderRadius = "12px";

        image.style.marginBottom = "20px";

        image.addEventListener("error", function () {
            image.remove();
        }, { once: true });

        dialogContent.appendChild(image);
    }

    // Category

    const category = document.createElement("span");

    category.className = "eyebrow";

    category.textContent =
        story.category.toUpperCase();

    // Title

    const title = document.createElement("h2");

    title.textContent = story.title;

    // Metadata

    const metadata = document.createElement("p");

    metadata.textContent =
        story.status + " · " +
        story.words + " words · " +
        formatDate(story.updated);

    // Description

    const description = document.createElement("p");

    description.textContent = story.description;

    // Article content

    const body = document.createElement("div");

    body.className = "story-preview-body";

    renderMarkdown(
        story.content || "This draft does not have content yet.",
        body
    );

    dialogContent.append(
        category,
        title,
        metadata
    );

    if (story.description) {
        dialogContent.appendChild(description);
    }

    dialogContent.appendChild(body);

    storyDialog.setAttribute(
        "aria-label",
        story.title
    );

    storyDialog.showModal();
}

// ==================================
// Table Actions
// ==================================

tableBody.addEventListener("click", function (event) {

    const button =
        event.target.closest("[data-action]");

    if (!button) return;

    const story = stories.find(function (item) {

        return String(item.id) === button.dataset.id;
    });

    if (!story) return;

    // View article

    if (button.dataset.action === "view") {

        viewStory(story);
    }

    // Edit story

    if (button.dataset.action === "edit") {

        if (story.status === "Draft") {

            window.location.href =
                "create-blog.html?draft=" +
                encodeURIComponent(story.id);

        } else {

            showToast(
                "Published story editing will be available in Module 04."
            );
        }
    }
});

// ==================================
// Close Story Dialog
// ==================================

document.getElementById("closeStoryDialog")
    .addEventListener("click", function () {

        storyDialog.close();
    });

storyDialog.addEventListener("click", function (event) {

    if (event.target === storyDialog) {

        storyDialog.close();
    }
});

// ==================================
// Mobile Sidebar
// ==================================

function closeSidebar() {

    sidebar.classList.remove("open");

    sidebarOverlay.hidden = true;

    sidebarToggle.setAttribute(
        "aria-expanded",
        "false"
    );

    sidebarToggle.setAttribute(
        "aria-label",
        "Open sidebar"
    );

    document.body.style.overflow = "";
}

sidebarToggle.addEventListener("click", function () {

    const isOpen = sidebar.classList.toggle("open");

    sidebarOverlay.hidden = !isOpen;

    sidebarToggle.setAttribute(
        "aria-expanded",
        String(isOpen)
    );

    sidebarToggle.setAttribute(
        "aria-label",
        isOpen ? "Close sidebar" : "Open sidebar"
    );

    document.body.style.overflow =
        isOpen ? "hidden" : "";
});

sidebarOverlay.addEventListener(
    "click",
    closeSidebar
);

document.addEventListener("keydown", function (event) {

    if (event.key === "Escape") {

        closeSidebar();
    }
});

window.addEventListener("resize", function () {

    if (window.innerWidth > 900) {

        closeSidebar();
    }
});

// ==================================
// Sidebar Navigation
// ==================================

function updateSidebarSelection(view) {

    document.querySelectorAll("[data-view]")
        .forEach(function (button) {

            const isActive =
                button.dataset.view === view;

            button.classList.toggle(
                "active",
                isActive
            );

            if (isActive) {

                button.setAttribute(
                    "aria-current",
                    "true"
                );

            } else {

                button.removeAttribute(
                    "aria-current"
                );
            }
        });

    const labels = {
        overview: "Overview",
        All: "My stories",
        Draft: "Drafts",
        Published: "Published"
    };

    const breadcrumb =
        document.querySelector(".breadcrumb strong");

    if (breadcrumb) {

        breadcrumb.textContent =
            labels[view] || "Overview";
    }
}

document.querySelectorAll("[data-view]")
    .forEach(function (button) {

        button.addEventListener("click", function (event) {

            event.preventDefault();

            const view = button.dataset.view;

            updateSidebarSelection(view);

            searchInput.value = "";

            if (view === "overview") {

                setFilter("All");

                window.scrollTo({
                    top: 0,
                    behavior: "smooth"
                });

            } else {

                setFilter(view);

                document.getElementById("myStories")
                    .scrollIntoView({
                        behavior: "smooth"
                    });
            }

            closeSidebar();
        });
    });

// ==================================
// Update Writer Profile
// ==================================

function updateUserProfile() {

    if (!currentUser) return;

    const fullName =
        String(currentUser.fullName || "Writer").trim() ||
        "Writer";

    const firstName =
        fullName.split(/\s+/)[0];

    const initial =
        firstName.charAt(0).toUpperCase();

    // Welcome heading

    const welcomeHeading =
        Array.from(document.querySelectorAll("h1"))
            .find(function (heading) {

                return heading.textContent
                    .trim()
                    .toLowerCase()
                    .startsWith("welcome");
            });

    if (welcomeHeading) {

        welcomeHeading.textContent =
            "Welcome, " + firstName + ".";
    }

    // Profile name

    document.querySelectorAll(
        ".sidebar strong, .sidebar small, .sidebar span, " +
        ".sidebar-profile strong, .profile-name"
    ).forEach(function (element) {

        if (
            element.children.length === 0 &&
            element.textContent.trim() === "Demo Writer"
        ) {

            element.textContent = fullName;
        }
    });

    // Profile avatar

    document.querySelectorAll(
        ".profile-avatar, .topbar-avatar, .sidebar-avatar"
    ).forEach(function (avatar) {

        avatar.textContent = initial;
    });
}

// ==================================
// Load Dashboard Stories
// ==================================

async function loadDashboardStories() {

    if (!currentUser || !currentUser.id) {

        return;
    }

    loadingStatus = "loading";

    renderStories();

    try {

        const response =
            await InkSpaceAPI.getAuthorBlogs(
                currentUser.id
            );

        if (!Array.isArray(response.blogs)) {

            throw new Error("Invalid stories response.");
        }

        stories = response.blogs
            .filter(function (story) {

                return story &&
                    story.id &&
                    story.authorId === currentUser.id &&
                    ["Draft", "Published"].includes(story.status);
            })
            .map(normalizeStory);

        // Most recently updated stories first

        stories.sort(function (first, second) {

            return (
                new Date(second.updated).getTime() || 0
            ) - (
                new Date(first.updated).getTime() || 0
            );
        });

        loadingStatus = "loaded";

        updateStatistics();

        renderStories();

    } catch (error) {

        loadingStatus = "error";

        stories = [];

        updateStatistics();

        renderStories();

        showToast(
            error.message ||
            "Unable to load your stories."
        );

        console.warn(
            "Dashboard request failed:",
            error.message
        );
    }
}

// ==================================
// Logout Functionality
// ==================================

function setupLogout() {

    const logoutLinks = new Set();

    document.querySelectorAll(
        ".exit-link, .logout-link, #logoutBtn"
    ).forEach(function (element) {

        logoutLinks.add(element);
    });

    // Find existing Exit demo link

    document.querySelectorAll("a, button")
        .forEach(function (element) {

            const label =
                element.textContent
                    .trim()
                    .toLowerCase();

            if (
                label === "exit demo" ||
                label === "logout" ||
                label === "log out"
            ) {

                logoutLinks.add(element);
            }
        });

    logoutLinks.forEach(function (element) {

        element.textContent = "Logout";

        element.addEventListener(
            "click",
            function (event) {

                event.preventDefault();

                InkSpaceSession.clear();

                window.location.replace("login.html");
            }
        );
    });
}

// ==================================
// Dynamic Copyright Year
// ==================================

document.getElementById("dashboardYear").textContent =
    new Date().getFullYear();

// ==================================
// Initialize Dashboard
// ==================================

if (!currentUser || !currentUser.id) {

    document.body.hidden = true;

    window.location.replace("login.html");

} else {

    updateUserProfile();

    setupLogout();

    updateStatistics();

    renderStories();

    updateSidebarSelection("overview");

    loadDashboardStories();
}

// Refresh stories when returning from browser history

window.addEventListener("pageshow", function (event) {

    if (!event.persisted) return;

    const savedUser = InkSpaceSession.get();

    if (
        !savedUser ||
        !currentUser ||
        savedUser.id !== currentUser.id
    ) {

        window.location.replace("login.html");

        return;
    }

    loadDashboardStories();
});