// ==================================
// InkSpace - Writing Studio
// Module 02: Backend Integration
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

const currentUser = InkSpaceSession.get();

const saveDraftButton = document.getElementById("saveDraftBtn");
const publishButton = document.getElementById("publishBtn");

let backendDraftId = null;
let isSaving = false;

let coverImage = "";
let toastTimer;
let coverLoading = false;
let coverRequest = 0;

// ==================================
// Notifications
// ==================================

function showToast(message, type = "success") {
    const toast = document.getElementById("editorToast");

    clearTimeout(toastTimer);

    toast.textContent = message;
    toast.className = "editor-toast " + type;
    toast.hidden = false;

    toastTimer = setTimeout(function () {
        toast.hidden = true;
    }, 4000);
}

// ==================================
// Word Count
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
// Live Writing Metrics
// ==================================

function updateMetrics() {
    const content = contentInput.value;
    const words = countWords(content);

    const minutes = words === 0
        ? 0
        : Math.ceil(words / 200);

    document.getElementById("wordCount").textContent =
        words + (words === 1 ? " word" : " words");

    document.getElementById("readingTime").textContent =
        minutes + " min read";

    document.getElementById("characterCount").textContent =
        content.length + " characters";

    document.getElementById("titleCount").textContent =
        titleInput.value.length + " / 120";

    document.getElementById("descriptionCount").textContent =
        descriptionInput.value.length + " / 200 characters";
}

function markUnsaved() {
    saveStatus.textContent = "Unsaved changes";
    publicationStatus.textContent = "Unpublished changes";

    updateMetrics();
}

[
    titleInput,
    contentInput,
    categoryInput,
    descriptionInput
].forEach(function (input) {
    input.addEventListener("input", markUnsaved);
});

// ==================================
// Cover Image Preview
// ==================================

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

coverInput.addEventListener("change", function () {
    const file = coverInput.files[0];

    if (!file) return;

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
        showToast(
            "Please select a JPG, PNG or WEBP image.",
            "error"
        );

        coverInput.value = "";
        return;
    }

    if (file.size > 1024 * 1024) {
        showToast(
            "Cover image must be smaller than 1 MB.",
            "error"
        );

        coverInput.value = "";
        return;
    }

    const request = ++coverRequest;

    coverLoading = true;

    const reader = new FileReader();

    reader.onload = function () {
        if (request !== coverRequest) return;

        coverLoading = false;

        displayCover(reader.result);
        markUnsaved();
    };

    reader.onerror = function () {
        if (request !== coverRequest) return;

        coverLoading = false;

        showToast(
            "Unable to read the selected image.",
            "error"
        );
    };

    reader.readAsDataURL(file);
});

uploadLabel.addEventListener("keydown", function (event) {
    if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        coverInput.click();
    }
});

removeCover.addEventListener("click", function () {
    coverRequest++;
    coverLoading = false;

    coverInput.value = "";

    displayCover("");
    markUnsaved();
});

// ==================================
// Markdown Formatting Toolbar
// ==================================

function applyFormatting(format) {
    const start = contentInput.selectionStart;
    const end = contentInput.selectionEnd;

    const selected = contentInput.value.slice(start, end);

    let formatted = selected;

    switch (format) {

        case "bold":
            formatted = "**" + (selected || "Bold text") + "**";
            break;

        case "italic":
            formatted = "*" + (selected || "Italic text") + "*";
            break;

        case "h1":
            formatted = "\n# " + (selected || "Heading") + "\n";
            break;

        case "h2":
            formatted = "\n## " + (selected || "Subheading") + "\n";
            break;

        case "list":
            formatted = "\n" +
                (selected || "List item")
                    .split("\n")
                    .map(function (line) {
                        return "- " + line;
                    })
                    .join("\n") +
                "\n";

            break;

        case "quote":
            formatted = "\n" +
                (selected || "Your quote")
                    .split("\n")
                    .map(function (line) {
                        return "> " + line;
                    })
                    .join("\n") +
                "\n";

            break;

        case "line":
            formatted = "\n---\n";
            break;
    }

    if (
        contentInput.maxLength >= 0 &&
        contentInput.value.length -
        (end - start) +
        formatted.length >
        contentInput.maxLength
    ) {
        showToast(
            "The story content is too long.",
            "error"
        );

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

document.querySelectorAll("[data-format]")
    .forEach(function (button) {
        button.addEventListener("click", function () {
            applyFormatting(button.dataset.format);
        });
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
            const strong = document.createElement("strong");

            strong.textContent = part.slice(2, -2);

            element.appendChild(strong);

        } else if (
            part.startsWith("*") &&
            part.endsWith("*")
        ) {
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

// ==================================
// Safe Article Rendering
// ==================================

function renderMarkdown(text, container) {
    const lines = text.split("\n");

    let currentList = null;

    lines.forEach(function (rawLine) {
        const line = rawLine.trim();

        if (line.startsWith("- ")) {

            if (!currentList) {
                currentList = document.createElement("ul");

                container.appendChild(currentList);
            }

            const item = document.createElement("li");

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

        appendFormattedText(element, value);

        container.appendChild(element);
    });
}

// ==================================
// Article Preview
// ==================================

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
        categoryInput.value.toUpperCase() ||
        "UNCATEGORIZED";

    const title = document.createElement("h2");

    title.textContent =
        titleInput.value.trim() ||
        "Untitled story";

    const metadata = document.createElement("p");

    const authorName =
        currentUser && currentUser.fullName
            ? currentUser.fullName
            : "Writer";

    const readingMinutes = Math.ceil(
        countWords(contentInput.value) / 200
    );

    metadata.textContent =
        authorName + " · " + readingMinutes + " min read";

    const description = document.createElement("p");

    description.className = "preview-description";

    description.textContent =
        descriptionInput.value.trim();

    const body = document.createElement("div");

    body.className = "preview-body";

    renderMarkdown(
        contentInput.value ||
        "Your story will appear here.",
        body
    );

    previewContent.append(
        category,
        title,
        metadata
    );

    if (description.textContent) {
        previewContent.appendChild(description);
    }

    previewContent.appendChild(body);

    previewDialog.setAttribute(
        "aria-label",
        title.textContent
    );

    previewDialog.showModal();
}

document.getElementById("previewBtn")
    .addEventListener("click", previewStory);

document.getElementById("closePreview")
    .addEventListener("click", function () {
        previewDialog.close();
    });

previewDialog.addEventListener("click", function (event) {
    if (event.target === previewDialog) {
        previewDialog.close();
    }
});

// ==================================
// Backend Loading State
// ==================================

function setSavingState(loading) {
    isSaving = loading;

    saveDraftButton.disabled = loading;
    publishButton.disabled = loading;

    [
        titleInput,
        contentInput,
        categoryInput,
        descriptionInput,
        coverInput,
        removeCover
    ].forEach(function (input) {
        input.disabled = loading;
    });

    document.querySelectorAll("[data-format]")
        .forEach(function (button) {
            button.disabled = loading;
        });

    blogForm.setAttribute(
        "aria-busy",
        String(loading)
    );
}

// ==================================
// Collect Story Data
// ==================================

function getStoryData(status) {
    return {
        title:
            titleInput.value.trim() ||
            "Untitled story",

        category:
            categoryInput.value ||
            "Other",

        description:
            descriptionInput.value.trim(),

        content:
            contentInput.value.trim(),

        coverImage: coverImage,

        status: status,

        authorId: currentUser.id,

        draftId: backendDraftId
    };
}

// ==================================
// Save or Publish Story
// ==================================

async function saveStory(status) {

    if (!currentUser || !currentUser.id || isSaving) {
        return;
    }

    if (coverLoading) {
        showToast(
            "Please wait for the image to load.",
            "error"
        );

        return;
    }

    // Published article validation

    if (status === "Published") {

        if (!blogForm.reportValidity()) {
            return;
        }

        if (!titleInput.value.trim()) {
            showToast(
                "Please enter a story title.",
                "error"
            );

            titleInput.focus();

            return;
        }

        if (!categoryInput.value) {
            showToast(
                "Please select a category.",
                "error"
            );

            categoryInput.focus();

            return;
        }

        if (!descriptionInput.value.trim()) {
            showToast(
                "Please enter a short description.",
                "error"
            );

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

    } else {

        // Draft validation

        const hasContent =
            titleInput.value.trim() ||
            contentInput.value.trim() ||
            descriptionInput.value.trim() ||
            coverImage;

        if (!hasContent) {
            showToast(
                "Write something before saving a draft.",
                "error"
            );

            return;
        }
    }

    // Collect data before disabling inputs

    const payload = getStoryData(status);

    setSavingState(true);

    saveStatus.textContent =
        status === "Draft"
            ? "Saving draft..."
            : "Publishing...";

    let published = false;

    try {

        const response = await InkSpaceAPI.createBlog(
            payload
        );

        // Draft saved successfully

        if (status === "Draft") {

            backendDraftId = response.blog.id;

            // Preserve draft ID in URL
            // Allows restoration after refresh

            const url = new URL(
                window.location.href
            );

            url.searchParams.set(
                "draft",
                backendDraftId
            );

            history.replaceState(
                null,
                "",
                url.href
            );

            saveStatus.textContent = "Draft saved";

            publicationStatus.textContent =
                "Saved on server";

            showToast(
                "Draft saved successfully."
            );

        } else {

            // Article published successfully

            published = true;

            backendDraftId = null;

            saveStatus.textContent = "Published";

            publicationStatus.textContent = "Published";

            showToast(
                "Story published successfully."
            );

            window.location.href = "dashboard.html";
        }

    } catch (error) {

        saveStatus.textContent =
            status === "Draft"
                ? "Save failed"
                : "Publish failed";

        showToast(
            error.message || "Something went wrong.",
            "error"
        );

    } finally {

        if (!published) {
            setSavingState(false);
        }
    }
}

// ==================================
// Save Draft Button
// ==================================

saveDraftButton.addEventListener(
    "click",
    function (event) {

        event.preventDefault();

        saveStory("Draft");
    }
);

// ==================================
// Publish Button
// ==================================

publishButton.addEventListener(
    "click",
    function (event) {

        event.preventDefault();

        saveStory("Published");
    }
);

// ==================================
// Form Submission
// ==================================

blogForm.addEventListener(
    "submit",
    function (event) {

        event.preventDefault();

        saveStory("Published");
    }
);

// ==================================
// Restore Backend Draft
// ==================================

async function restoreDraft() {

    const params = new URLSearchParams(
        window.location.search
    );

    const draftId = params.get("draft");

    if (
        !draftId ||
        !currentUser ||
        !currentUser.id
    ) {
        return;
    }

    setSavingState(true);

    saveStatus.textContent = "Loading draft...";

    let restored = false;

    try {

        const response =
            await InkSpaceAPI.getAuthorBlogs(
                currentUser.id
            );

        const story = response.blogs.find(
            function (item) {
                return (
                    item.id === draftId &&
                    item.status === "Draft"
                );
            }
        );

        if (!story) {
            throw new Error(
                "Draft not found. Return to the dashboard or open a new story."
            );
        }

        backendDraftId = story.id;

        titleInput.value =
            story.title === "Untitled story"
                ? ""
                : story.title;

        contentInput.value =
            story.content || "";

        categoryInput.value =
            story.category || "";

        descriptionInput.value =
            story.description || "";

        displayCover(
            story.coverImage || ""
        );

        saveStatus.textContent =
            "Saved draft restored";

        publicationStatus.textContent =
            "Saved draft";

        updateMetrics();

        restored = true;

    } catch (error) {

        saveStatus.textContent =
            "Draft unavailable";

        showToast(
            error.message ||
            "Unable to restore the saved draft.",
            "error"
        );

    } finally {

        if (restored) {
            setSavingState(false);
        }
    }
}

// ==================================
// Update Development Message
// ==================================

const editorNote = document.querySelector(
    ".editor-demo-note"
);

if (editorNote) {
    editorNote.textContent =
        "Connected to InkSpace backend. Stories are stored temporarily on the server.";
}

// ==================================
// Initialize Editor
// ==================================

document.getElementById("editorYear").textContent =
    new Date().getFullYear();

updateMetrics();

// Require temporary login identity

if (!currentUser || !currentUser.id) {

    setSavingState(true);

    window.location.replace("login.html");

} else {

    restoreDraft();
}