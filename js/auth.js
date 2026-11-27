
// ==================================
// InkSpace — Authentication UI
// Module 01: Frontend Demonstration
// ==================================

// Password Visibility

document.querySelectorAll(".password-toggle").forEach((button) => {
    button.addEventListener("click", () => {
        const input = document.getElementById(button.dataset.target);

        if (!input) return;

        const isHidden = input.type === "password";

        input.type = isHidden ? "text" : "password";

        button.textContent = isHidden ? "Hide" : "Show";

        button.setAttribute("aria-pressed", String(isHidden));

        button.setAttribute(
            "aria-label",
            isHidden ? "Hide password" : "Show password"
        );
    });
});

// Form Feedback

function showMessage(message, type = "error") {
    const messageBox = document.getElementById("formMessage");

    if (!messageBox) return;

    messageBox.textContent = message;
    messageBox.className = `form-message ${type}`;
    messageBox.hidden = false;
}

function clearMessage() {
    const messageBox = document.getElementById("formMessage");

    if (messageBox) {
        messageBox.hidden = true;
        messageBox.textContent = "";
    }
}

// Login Form

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", (event) => {
        event.preventDefault();
        clearMessage();

        if (!loginForm.checkValidity()) {
            loginForm.reportValidity();
            return;
        }

        showMessage(
            "Form validated successfully! Account authentication " +
            "will be connected during backend development.",
            "success"
        );

        loginForm.reset();
    });
}

// Registration Form

const registerForm = document.getElementById("registerForm");

if (registerForm) {
    const fullName = document.getElementById("fullName");
    const password = document.getElementById("password");
    const confirmPassword = document.getElementById("confirmPassword");

    const strengthBar = document.getElementById("strengthBar");
    const strengthText = document.getElementById("strengthText");

    // Live Password Strength Feedback

    function updatePasswordStrength() {
        const value = password.value;

        if (!value) {
            strengthBar.style.width = "0%";
            strengthText.textContent = "Password strength";
            return;
        }

        let score = 0;

        if (value.length >= 8) score++;
        if (value.length >= 12) score++;
        if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score++;
        if (/[0-9]/.test(value)) score++;
        if (/[^a-zA-Z0-9]/.test(value)) score++;

        if (value.length < 8) {
            score = 1;
        }

        const levels = [
            { label: "Very weak", color: "#c44949", width: 20 },
            { label: "Weak", color: "#d17b42", width: 40 },
            { label: "Fair", color: "#c6a342", width: 60 },
            { label: "Good", color: "#75965d", width: 80 },
            { label: "Strong", color: "#31563e", width: 100 }
        ];

        const level = levels[Math.max(0, score - 1)];

        strengthBar.style.width = `${level.width}%`;
        strengthBar.style.backgroundColor = level.color;
        strengthText.textContent = level.label;
    }

    function validatePasswords() {
        const mismatch =
            confirmPassword.value !== "" &&
            password.value !== confirmPassword.value;

        confirmPassword.setCustomValidity(
            mismatch ? "Passwords do not match." : ""
        );
    }

    password.addEventListener("input", () => {
        updatePasswordStrength();
        validatePasswords();
        clearMessage();
    });

    confirmPassword.addEventListener("input", validatePasswords);

    fullName.addEventListener("input", () => {
        fullName.setCustomValidity(
            fullName.value.trim().length < 2
                ? "Please enter at least two characters."
                : ""
        );
    });

    // Registration Submission

    registerForm.addEventListener("submit", (event) => {
        event.preventDefault();
        clearMessage();

        fullName.setCustomValidity(
            fullName.value.trim().length < 2
                ? "Please enter your full name."
                : ""
        );

        validatePasswords();

        if (!registerForm.checkValidity()) {
            registerForm.reportValidity();
            return;
        }

        showMessage(
            "Registration form validated successfully! " +
            "No account has been created or stored. " +
            "Database integration is coming in a later module.",
            "success"
        );

        registerForm.reset();
        confirmPassword.setCustomValidity("");
        fullName.setCustomValidity("");
        updatePasswordStrength();
    });
}

// Dynamic Copyright Year

document.querySelectorAll(".current-year").forEach((element) => {
    element.textContent = new Date().getFullYear();
});
