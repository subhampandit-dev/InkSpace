
// =================================
// InkSpace — Writer Dashboard
// Module 01: Frontend Demonstration
// =================================

// Temporary sample stories

const stories = [
    {
        id: 1,
        title: "The beauty of doing less.",
        category: "Lifestyle",
        status: "Published",
        updated: "2026-11-26",
        words: 680,
        theme: "art-sage",
        description:
            "An exploration of simplicity and intentional living."
    },
    {
        id: 2,
        title: "Building a more human internet.",
        category: "Technology",
        status: "Published",
        updated: "2026-11-24",
        words: 1240,
        theme: "art-blue",
        description:
            "Exploring technology and meaningful human connection."
    },
    {
        id: 3,
        title: "A little more creativity.",
        category: "Design",
        status: "Draft",
        updated: "2026-11-23",
        words: 320,
        theme: "art-sand",
        description:
            "Ideas about developing a sustainable creative practice."
    },
    {
        id: 4,
        title: "Notes from a quiet morning.",
        category: "Lifestyle",
        status: "Draft",
        updated: "2026-11-21",
        words: 480,
        theme: "art-lavender",
        description:
            "A collection of reflections on slowing down."
    }
];

// Load stories created in the Writing Studio

try {
    const savedStories = JSON.parse(
        localStorage.getItem("inkspace_stories") || "[]"
    );

    if (Array.isArray(savedStories)) {
        stories.unshift(...savedStories);
    }

} catch (error) {
    console.warn("Unable to load locally saved stories.");
}

// DOM References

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

// Update Dashboard Statistics

function updateStatistics() {
    const published = stories.filter(
        (story) => story.status === "Published"
    ).length;

    const drafts = stories.filter(
        (story) => story.status === "Draft"
    ).length;

    const totalWords = stories.reduce(
        (total, story) => total + story.words,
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

// Date Formatting

function formatDate(date) {
    return new Date(`${date}T00:00:00`).toLocaleDateString(
        "en-GB",
        {
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );
}

// Create Table Cell

function createCell(text) {
    const cell = document.createElement("td");
    cell.textContent = text;
    return cell;
}

// Create Story Row

function createStoryRow(story) {
    const row = document.createElement("tr");

    // Story title and category

    const titleCell = document.createElement("td");

    const storyInfo = document.createElement("div");
    storyInfo.className = "story-info";

    const thumbnail = document.createElement("div");
    thumbnail.className = `story-thumbnail ${story.theme}`;
    thumbnail.textContent = "✦";
    thumbnail.setAttribute("aria-hidden", "true");

    const details = document.createElement("div");

    const title = document.createElement("strong");
    title.textContent = story.title;

    const category = document.createElement("small");
    category.textContent = story.category;

    details.append(title, category);
    storyInfo.append(thumbnail, details);
    titleCell.appendChild(storyInfo);

    // Status

    const statusCell = document.createElement("td");

    const status = document.createElement("span");

    status.className = story.status === "Published"
        ? "story-status status-published"
        : "story-status status-draft";

    status.textContent = story.status;

    statusCell.appendChild(status);

    // Actions

    const actionsCell = document.createElement("td");

    const actions = document.createElement("div");
    actions.className = "story-actions";

    const viewButton = document.createElement("button");

    viewButton.className = "action-btn";
    viewButton.textContent = "View";
    viewButton.dataset.action = "view";
    viewButton.dataset.id = story.id;

    viewButton.setAttribute(
        "aria-label",
        `View ${story.title}`
    );

    const editButton = document.createElement("button");

    editButton.className = "action-btn";
    editButton.textContent = "Edit";
    editButton.dataset.action = "edit";
    editButton.dataset.id = story.id;

    editButton.setAttribute(
        "aria-label",
        `Edit ${story.title}`
    );

    actions.append(viewButton, editButton);
    actionsCell.appendChild(actions);

    row.append(
        titleCell,
        statusCell,
        createCell(formatDate(story.updated)),
        createCell(story.words.toLocaleString("en-IN")),
        actionsCell
    );

    return row;
}

// Render Stories

function renderStories() {
    const query = searchInput.value.trim().toLowerCase();

    const filteredStories = stories.filter((story) => {
        const matchesStatus =
            activeFilter === "All" ||
            story.status === activeFilter;

        const searchableText = [
            story.title,
            story.category,
            story.description
        ].join(" ").toLowerCase();

        return matchesStatus && searchableText.includes(query);
    });

    tableBody.replaceChildren();

    filteredStories.forEach((story) => {
        tableBody.appendChild(createStoryRow(story));
    });

    const count = filteredStories.length;

    storyCount.textContent =
        `${count} ${count === 1 ? "story" : "stories"}`;

    emptyState.hidden = count !== 0;

    document.querySelector(".table-wrapper").hidden =
        count === 0;
}

// Status Filtering

function setFilter(filter) {
    activeFilter = filter;

    document.querySelectorAll(".story-tab").forEach((button) => {
        const isActive = button.dataset.filter === filter;

        button.classList.toggle("active", isActive);

        button.setAttribute(
            "aria-pressed",
            String(isActive)
        );
    });

    renderStories();
}

storyTabs.addEventListener("click", (event) => {
    const button = event.target.closest(".story-tab");

    if (!button) return;

    setFilter(button.dataset.filter);

    updateSidebarSelection(button.dataset.filter);
});

// Search

searchInput.addEventListener("input", renderStories);

document.getElementById("clearSearch").addEventListener("click", () => {
    searchInput.value = "";

    setFilter("All");

    updateSidebarSelection("All");
});

// Notifications

function showToast(message) {
    const toast = document.getElementById("dashboardToast");

    clearTimeout(toastTimer);

    toast.textContent = message;
    toast.hidden = false;

    toastTimer = setTimeout(() => {
        toast.hidden = true;
    }, 3500);
}

// Story Details

function viewStory(story) {
    dialogContent.replaceChildren();

    const category = document.createElement("span");
    category.className = "eyebrow";
    category.textContent = story.category.toUpperCase();

    const title = document.createElement("h2");
    title.textContent = story.title;

    const metadata = document.createElement("p");
    metadata.textContent =
        `${story.status} · ${story.words} words · ` +
        formatDate(story.updated);

    const description = document.createElement("p");
    description.textContent = story.description;

    const note = document.createElement("p");

    note.textContent =
        story.content
        "This is a sample story preview for Module 01.";

    note.style.whiteSpace = "pre-wrap";

    dialogContent.append(
        category,
        title,
        metadata,
        description,
        note
    );

    storyDialog.setAttribute("aria-label", story.title);

    storyDialog.showModal();
}

// Table Actions

tableBody.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");

    if (!button) return;

    const story = stories.find(
        (item) => String(item.id) === button.dataset.id
    );

    if (!story) return;

    if (button.dataset.action === "view") {
        viewStory(story);
    }

    if (button.dataset.action === "edit") {
        showToast(
            "Story editing will be available in Module 04."
        );
    }
});

document.getElementById("closeStoryDialog").addEventListener(
    "click",
    () => storyDialog.close()
);

storyDialog.addEventListener("click", (event) => {
    if (event.target === storyDialog) {
        storyDialog.close();
    }
});

// Mobile Sidebar

function closeSidebar() {
    sidebar.classList.remove("open");

    sidebarOverlay.hidden = true;

    sidebarToggle.setAttribute("aria-expanded", "false");
    sidebarToggle.setAttribute("aria-label", "Open sidebar");

    document.body.style.overflow = "";
}

sidebarToggle.addEventListener("click", () => {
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

    document.body.style.overflow = isOpen ? "hidden" : "";
});

sidebarOverlay.addEventListener("click", closeSidebar);

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        closeSidebar();
    }
});

window.addEventListener("resize", () => {
    if (window.innerWidth > 900) {
        closeSidebar();
    }
});

// Sidebar Navigation

function updateSidebarSelection(view) {
    document.querySelectorAll("[data-view]").forEach((button) => {
        const isActive = button.dataset.view === view;

        button.classList.toggle("active", isActive);

        if (isActive) {
            button.setAttribute("aria-current", "true");
        } else {
            button.removeAttribute("aria-current");
        }
    });

    const labels = {
        overview: "Overview",
        All: "My stories",
        Draft: "Drafts",
        Published: "Published"
    };

    document.querySelector(".breadcrumb strong").textContent =
        labels[view] || "Overview";
}

document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => {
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

            document.getElementById("myStories").scrollIntoView({
                behavior: "smooth"
            });
        }

        closeSidebar();
    });
});

// Dynamic Year

document.getElementById("dashboardYear").textContent =
    new Date().getFullYear();

// Initialize Dashboard

updateStatistics();
renderStories();
updateSidebarSelection("overview");
