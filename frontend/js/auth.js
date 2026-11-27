
// ==================================
// InkSpace - Authentication Logic
// Module 02: Backend Integration
// ==================================

// Password visibility controls

document.querySelectorAll(".password-toggle")
    .forEach(function (button) {

        button.addEventListener("click", function () {

            const input = document.getElementById(
                button.dataset.target
            );

            if (!input) return;

            const isHidden = input.type === "password";

            input.type = isHidden ? "text" : "password";

            button.textContent = isHidden ? "Hide" : "Show";

            button.setAttribute(
                "aria-pressed",
                String(isHidden)
            );

            button.setAttribute(
                "aria-label",
                isHidden ? "Hide password" : "Show password"
            );
        });
    });

// Display form messages

function showMessage(message, type = "error") {

    const messageBox = document.getElementById(
        "formMessage"
    );

    if (!messageBox) return;

    messageBox.textContent = message;
    messageBox.className = "form-message " + type;
    messageBox.hidden = false;
}

function clearMessage() {

    const messageBox = document.getElementById(
        "formMessage"
    );

    if (messageBox) {
        messageBox.hidden = true;
        messageBox.textContent = "";
    }
}

// Button loading state

function setLoading(form, loading, text) {

    const button = form.querySelector(
        'button[type="submit"]'
    );

    button.disabled = loading;
    button.textContent = text;

    form.setAttribute(
        "aria-busy",
        String(loading)
    );
}

// ==================================
// Login functionality
// ==================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    const demoNote = loginForm.querySelector(".demo-note");

    if (demoNote) {
        demoNote.textContent =
            "Connected to InkSpace backend. Use a test account during development.";
    }

    loginForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();

            clearMessage();

            if (!loginForm.reportValidity()) return;

            const email = document.getElementById(
                "email"
            ).value.trim();

            const password = document.getElementById(
                "password"
            ).value;

            setLoading(
                loginForm,
                true,
                "Signing in..."
            );

            try {

                const response = await InkSpaceAPI.login({
                    email: email,
                    password: password
                });

                InkSpaceSession.save(response.user);

                showMessage(
                    "Login successful. Redirecting to your dashboard.",
                    "success"
                );

                loginForm.reset();

                window.location.href = "dashboard.html";

            } catch (error) {

                showMessage(error.message, "error");

                setLoading(
                    loginForm,
                    false,
                    "Sign in"
                );
            }
        }
    );
}

// ==================================
// Registration functionality
// ==================================

const registerForm = document.getElementById(
    "registerForm"
);

if (registerForm) {

    const fullName = document.getElementById("fullName");

    const password = document.getElementById("password");

    const confirmPassword = document.getElementById(
        "confirmPassword"
    );

    const strengthBar = document.getElementById(
        "strengthBar"
    );

    const strengthText = document.getElementById(
        "strengthText"
    );

    const demoNote = registerForm.querySelector(".demo-note");

    if (demoNote) {
        demoNote.textContent =
            "Development version. Test accounts are stored temporarily on the backend.";
    }

    // Password strength indicator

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

        if (
            /[a-z]/.test(value) &&
            /[A-Z]/.test(value)
        ) score++;

        if (/[0-9]/.test(value)) score++;

        if (/[^a-zA-Z0-9]/.test(value)) score++;

        if (value.length < 8) score = 1;

        const levels = [
            {
                label: "Very weak",
                color: "#c44949"
            },
            {
                label: "Weak",
                color: "#d17b42"
            },
            {
                label: "Fair",
                color: "#c6a342"
            },
            {
                label: "Good",
                color: "#75965d"
            },
            {
                label: "Strong",
                color: "#31563e"
            }
        ];

        const level = levels[Math.max(0, score - 1)];

        strengthBar.style.width = score * 20 + "%";

        strengthBar.style.backgroundColor = level.color;

        strengthText.textContent = level.label;
    }

    // Confirm password validation

    function validatePasswords() {

        const mismatch =
            confirmPassword.value !== "" &&
            password.value !== confirmPassword.value;

        confirmPassword.setCustomValidity(
            mismatch ? "Passwords do not match." : ""
        );

        const passwordBytes =
            new TextEncoder().encode(password.value).length;

        password.setCustomValidity(
            passwordBytes > 72
                ? "Password cannot exceed 72 UTF-8 bytes."
                : ""
        );
    }

    password.addEventListener("input", function () {

        updatePasswordStrength();
        validatePasswords();
        clearMessage();
    });

    confirmPassword.addEventListener(
        "input",
        validatePasswords
    );

    fullName.addEventListener("input", function () {

        fullName.setCustomValidity(
            fullName.value.trim().length < 2
                ? "Please enter your full name."
                : ""
        );
    });

    // Register user through backend

    registerForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();

            clearMessage();

            validatePasswords();

            fullName.setCustomValidity(
                fullName.value.trim().length < 2
                    ? "Please enter your full name."
                    : ""
            );

            if (!registerForm.reportValidity()) return;

            const userData = {

                fullName: fullName.value.trim(),

                email: document.getElementById(
                    "email"
                ).value.trim(),

                password: password.value
            };

            setLoading(
                registerForm,
                true,
                "Creating account..."
            );

            try {

                await InkSpaceAPI.register(userData);

                showMessage(
                    "Account created successfully. Redirecting to login.",
                    "success"
                );

                registerForm.reset();

                updatePasswordStrength();

                window.location.href = "login.html";

            } catch (error) {

                showMessage(
                    error.message,
                    "error"
                );

                setLoading(
                    registerForm,
                    false,
                    "Create account"
                );
            }
        }
    );
}

// Dynamic copyright year

document.querySelectorAll(".current-year")
    .forEach(function (element) {

        element.textContent =
            new Date().getFullYear();
    });
