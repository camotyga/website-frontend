const logoutButton =
    document.getElementById("logoutButton");

if (logoutButton) {
    logoutButton.addEventListener("click", function () {
        clearSession();
        window.location.href = "index.html";
    });
}