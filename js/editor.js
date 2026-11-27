
// ==================================
// InkSpace — Writing Studio
// Module 01: Frontend Demonstration
// ==================================

const blogForm = document.getElementById("blogForm");

const titleInput = document.getElementById("blogTitle");
const contentInput = document.getElementById("blogContent");
const categoryInput = document.getElementById("blogCategory");
const descriptionInput = document.getElementById("blogDescription");

const coverInput = document.getElementById("coverInput");
const coverPreview = document.getElementById("coverPreview");
const uploadLabel = document.getElementById("uploadLabel");
const removeCover = document.getElementById("removeCover");

const previewDialog = document.getElementById("previewDialog");
const previewContent = document.getElementById("previewContent");

const saveStatus = document.getElementById("saveStatus");
const publicationStatus = document.getElementById("publicationStatus");

const STORAGE_KEY = "inkspace_stories";
const DRAFT_KEY = "inkspace_current_draft";

let coverImage = "";
let currentStoryId = crypto.randomUUID();
let toastTimer;
let coverLoading = false;
let coverRequest = 0;

// Notifications

function showToast(message, type = "success") {
    const toast = document.getElementById("editorToast");

    clearTimeout(toastTimer);

    toast.textContent = message;
    toast.className = `editor-toast ${type}`;
    toast.hidden = false;

    toastTimer = setTimeout(() => {
        toast.hidden = true;
    }, 4000);
}

// Word Count

function countWords(text) {
    const cleaned = text
        .replace(/[*#>`]/g, "")
        .trim();

    return cleaned ? cleaned.split(/\s+/).length : 0;
}

// Live Writing Metrics

function updateMetrics() {
    const content = contentInput.value;
    const words = countWords(content);

    const minutes = words === 0
        ? 0
        : Math.ceil(words / 200);

    document.getElementById("wordCount").textContent =
        `${words} ${words === 1 ? "word" : "words"}`;

    document.getElementById("readingTime").textContent =
        `${minutes} min read`;

    document.getElementById("characterCount").textContent =
        `${content.length} characters`;

    document.getElementById("titleCount").textContent =
        `${titleInput.value.length} / 120`;

    document.getElementById("descriptionCount").textContent =
        `${descriptionInput.value.length} / 200 characters`;
}

function markUnsaved() {
    saveStatus.textContent = "Unsaved changes";
    publicationStatus.textContent = "Unpublished changes";
    updateMetrics();
}

[titleInput, contentInput, categoryInput, descriptionInput]
    .forEach((input) => {
        input.addEventListener("input", markUnsaved);
    });

// Cover Image Preview

function displayCover(image) {
    coverImage = image;

    if (image) {
        coverPreview.src = image;
        coverPreview.hidden = false;
        removeCover.hidden = false;
        uploadLabel.hidden = true;
    } else {
        coverPreview.removeAttribute("src");
        coverPreview.hidden = true;
        removeCover.hidden = true;
        uploadLabel.hidden = false;
    }
}

coverInput.addEventListener("change", () => {
    const file = coverInput.files[0];

    if (!file) return;

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
        showToast("Please select a JPG, PNG or WEBP image.", "error");
        coverInput.value = "";
        return;
    }

    if (file.size > 1024 * 1024) {
        showToast("Cover image must be smaller than 1 MB.", "error");
        coverInput.value = "";
        return;
    }

    const request = ++coverRequest;
    coverLoading = true;

    const reader = new FileReader();

    reader.onload = () => {
        if (request !== coverRequest) return;

        coverLoading = false;
        displayCover(reader.result);
        markUnsaved();
    };

    reader.onerror = () => {
        if (request !== coverRequest) return;

        coverLoading = false;
        showToast("Unable to read the selected image.", "error");
    };

    reader.readAsDataURL(file);
});

uploadLabel.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        coverInput.click();
    }
});

removeCover.addEventListener("click", () => {
    coverRequest++;
    coverLoading = false;
    coverInput.value = "";
    displayCover("");
    markUnsaved();
});

// Markdown Formatting Toolbar

function applyFormatting(format) {
    const start = contentInput.selectionStart;
    const end = contentInput.selectionEnd;

    const selected = contentInput.value.slice(start, end);
    let formatted = selected;

    switch (format) {
        case "bold":
            formatted = `**${selected || "Bold text"}**`;
            break;

        case "italic":
            formatted = `*${selected || "Italic text"}*`;
            break;

        case "h1":
            formatted = `\n# ${selected || "Heading"}\n`;
            break;

        case "h2":
            formatted = `\n## ${selected || "Subheading"}\n`;
            break;

        case "list":
            formatted = "\n" + (selected || "List item")
                .split("\n")
                .map((line) => `- ${line}`)
                .join("\n") + "\n";
            break;

        case "quote":
            formatted = "\n" + (selected || "Your quote")
                .split("\n")
                .map((line) => `> ${line}`)
                .join("\n") + "\n";
            break;

        case "line":
            formatted = "\n---\n";
            break;
    }

    if (
        contentInput.value.length -
        (end - start) +
        formatted.length >
        contentInput.maxLength
    ) {
        showToast("The story content is too long.", "error");
        return;
    }

    contentInput.setRangeText(
        formatted,
        start,
        end,
        "end"
    );

    contentInput.focus();
    markUnsaved();
}

document.querySelectorAll("[data-format]").forEach((button) => {
    button.addEventListener("click", () => {
        applyFormatting(button.dataset.format);
    });
});

// Safe Inline Markdown Rendering

function appendFormattedText(element, text) {
    const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;

    const parts = text.split(pattern);

    parts.forEach((part) => {
        if (part.startsWith("**") && part.endsWith("**")) {
            const strong = document.createElement("strong");

            strong.textContent = part.slice(2, -2);
            element.appendChild(strong);

        } else if (part.startsWith("*") && part.endsWith("*")) {
            const em = document.createElement("em");

            em.textContent = part.slice(1, -1);
            element.appendChild(em);

        } else {
            element.appendChild(
                document.createTextNode(part)
            );
        }
    });
}

// Safe Article Rendering

function renderMarkdown(text, container) {
    const lines = text.split("\n");

    let currentList = null;

    lines.forEach((rawLine) => {
        const line = rawLine.trim();

        if (line.startsWith("- ")) {
            if (!currentList) {
                currentList = document.createElement("ul");
                container.appendChild(currentList);
            }

            const item = document.createElement("li");

            appendFormattedText(item, line.slice(2));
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

        appendFormattedText(element, value);
        container.appendChild(element);
    });
}

// Article Preview

function previewStory() {
    previewContent.replaceChildren();

    if (coverImage) {
        const image = document.createElement("img");

        image.src = coverImage;
        image.alt = "Article cover";
        image.className = "preview-cover";

        previewContent.appendChild(image);
    }

    const category = document.createElement("span");
    category.className = "eyebrow";
    category.textContent =
        categoryInput.value.toUpperCase() || "UNCATEGORIZED";

    const title = document.createElement("h2");
    title.textContent =
        titleInput.value.trim() || "Untitled story";

    const metadata = document.createElement("p");

    metadata.textContent =
        `Demo Writer · ${Math.ceil(
            countWords(contentInput.value) / 200
        )} min read`;

    const description = document.createElement("p");
    description.className = "preview-description";
    description.textContent = descriptionInput.value.trim();

    const body = document.createElement("div");
    body.className = "preview-body";

    renderMarkdown(
        contentInput.value || "Your story will appear here.",
        body
    );

    previewContent.append(category, title, metadata);

    if (description.textContent) {
        previewContent.appendChild(description);
    }

    previewContent.appendChild(body);

    previewDialog.setAttribute("aria-label", title.textContent);
    previewDialog.showModal();
}

document.getElementById("previewBtn")
    .addEventListener("click", previewStory);

document.getElementById("closePreview")
    .addEventListener("click", () => {
        previewDialog.close();
    });

previewDialog.addEventListener("click", (event) => {
    if (event.target === previewDialog) {
        previewDialog.close();
    }
});

// Collect Story Data

function getStoryData(status) {
    const content = contentInput.value.trim();

    const themes = {
        Technology: "art-blue",
        Design: "art-sand",
        Lifestyle: "art-sage",
        Productivity: "art-rose",
        Travel: "art-lavender",
        Education: "art-moss"
    };

    const now = new Date();

    const updated = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0")
    ].join("-");

    return {
        id: currentStoryId,
        title: titleInput.value.trim() || "Untitled story",
        category: categoryInput.value || "Other",
        description: descriptionInput.value.trim(),
        content,
        coverImage,
        status,
        updated,
        words: countWords(content),
        theme: themes[categoryInput.value] || "art-sage",
        author: "Demo Writer"
    };
}

// Browser Storage

function readStories() {
    const data = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
    );

    if (!Array.isArray(data)) {
        throw new Error("Invalid story storage");
    }

    return data;
}

function persistStory(story) {
    const stories = readStories();

    const index = stories.findIndex(
        (item) => item.id === story.id
    );

    if (index >= 0) {
        stories[index] = story;
    } else {
        stories.unshift(story);
    }

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(stories)
    );
}

// Save Draft

function saveDraft() {
    if (coverLoading) {
        showToast("Please wait for the image to load.", "error");
        return;
    }

    const hasContent =
        titleInput.value.trim() ||
        contentInput.value.trim() ||
        descriptionInput.value.trim() ||
        coverImage;

    if (!hasContent) {
        showToast("Write something before saving a draft.", "error");
        return;
    }

    try {
        const story = getStoryData("Draft");

        persistStory(story);

        localStorage.setItem(DRAFT_KEY, story.id);

        saveStatus.textContent = "Draft saved";
        publicationStatus.textContent = "Saved draft";

        showToast("Your draft has been saved in this browser.");

    } catch (error) {
        showToast(
            "Unable to save. Browser storage may be full or unavailable.",
            "error"
        );
    }
}

document.getElementById("saveDraftBtn")
    .addEventListener("click", saveDraft);

// Publish Story

function publishStory() {
    if (coverLoading) {
        showToast("Please wait for the image to load.", "error");
        return;
    }

    if (!blogForm.reportValidity()) return;

    if (!titleInput.value.trim()) {
        showToast("Please enter a story title.", "error");
        titleInput.focus();
        return;
    }

    if (!descriptionInput.value.trim()) {
        showToast("Please enter a short description.", "error");
        descriptionInput.focus();
        return;
    }

    if (countWords(contentInput.value) < 10) {
        showToast(
            "Please write at least 10 words before publishing.",
            "error"
        );

        contentInput.focus();
        return;
    }

    try {
        const story = getStoryData("Published");

        persistStory(story);

        localStorage.removeItem(DRAFT_KEY);

        saveStatus.textContent = "Published locally";
        publicationStatus.textContent = "Published locally";

        window.location.href = "dashboard.html";

    } catch (error) {
        showToast(
            "Unable to publish. Browser storage may be full.",
            "error"
        );
    }
}

document.getElementById("publishBtn")
    .addEventListener("click", publishStory);

blogForm.addEventListener("submit", (event) => {
    event.preventDefault();
    publishStory();
});

// Restore Saved Draft

function restoreDraft() {
    try {
        const draftId = localStorage.getItem(DRAFT_KEY);

        if (!draftId) return;

        const story = readStories().find(
            (item) =>
                item.id === draftId &&
                item.status === "Draft"
        );

        if (!story) return;

        currentStoryId = story.id;

        titleInput.value =
            story.title === "Untitled story" ? "" : story.title;

        contentInput.value = story.content || "";

        categoryInput.value = story.category || "";

        descriptionInput.value = story.description || "";

        displayCover(story.coverImage || "");

        saveStatus.textContent = "Saved draft restored";
        publicationStatus.textContent = "Saved draft";

        updateMetrics();

    } catch (error) {
        showToast("Unable to restore the saved draft.", "error");
    }
}

// Initialize Editor

document.getElementById("editorYear").textContent =
    new Date().getFullYear();

restoreDraft();
updateMetrics();
