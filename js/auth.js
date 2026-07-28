function getToken() {
    return localStorage.getItem("token");
}

function getCurrentUser() {
    const user = localStorage.getItem("currentUser");

    return user ? JSON.parse(user) : null;
}

function clearSession() {
    localStorage.removeItem("token");
    localStorage.removeItem("currentUser");
}

function requireAuth() {
    const token = getToken();

    if (!token) {
        window.location.replace("index.html");
        return null;
    }

    return token;
}