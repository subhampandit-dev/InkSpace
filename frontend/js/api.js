// InkSpace - Central API Service

const API_BASE_URL = "https://inkspace-ybxp.onrender.com/api";

const InkSpaceAPI = {

    async request(endpoint, options = {}) {
        try {
            const response = await fetch(
                API_BASE_URL + endpoint,
                {
                    method: "GET",
                    ...options,
                    headers: {
                        "Content-Type": "application/json",
                        ...options.headers
                    }
                }
            );

            const data = await response.json();

            if (!response.ok || data.success === false) {
                throw new Error(
                    data.message || "Request failed."
                );
            }

            return data;

        } catch (error) {
            if (error instanceof TypeError) {
                throw new Error(
                    "Cannot connect to the backend. Make sure the server is running."
                );
            }

            throw error;
        }
    },

    health() {
        return this.request("/health");
    },

    register(userData) {
        return this.request("/auth/register", {
            method: "POST",
            body: JSON.stringify(userData)
        });
    },

    login(credentials) {
        return this.request("/auth/login", {
            method: "POST",
            body: JSON.stringify(credentials)
        });
    },

    createBlog(blogData) {
        return this.request("/blogs", {
            method: "POST",
            body: JSON.stringify(blogData)
        });
    },

    getBlogs() {
        return this.request("/blogs");
    },

    getBlogById(id) {
        return this.request(
            "/blogs/" + encodeURIComponent(id)
        );
    },

    getAuthorBlogs(authorId) {
        return this.request(
            "/blogs/author/" + encodeURIComponent(authorId)
        );
    }
};

// Temporary user identity

const InkSpaceSession = {

    save(user) {
        sessionStorage.setItem(
            "inkspace_user",
            JSON.stringify(user)
        );
    },

    get() {
        try {
            return JSON.parse(
                sessionStorage.getItem("inkspace_user")
            );
        } catch (error) {
            return null;
        }
    },

    clear() {
        sessionStorage.removeItem("inkspace_user");
    }
};