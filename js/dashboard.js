const token = requireAuth();

const dashboardMessage =
    document.getElementById("dashboardMessage");

const deleteAccountButton =
    document.getElementById("deleteAccountButton");

const changePasswordButton =
    document.getElementById("changePasswordButton");

function getInitials(firstName, lastName) {
    const firstInitial =
        firstName?.charAt(0).toUpperCase() || "";

    const lastInitial =
        lastName?.charAt(0).toUpperCase() || "";

    return firstInitial + lastInitial || "U";
}

async function loadDashboard() {
    if (!token) {
        return;
    }

    try {
        const user = await apiRequest("/users/me", {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        localStorage.setItem(
            "currentUser",
            JSON.stringify(user)
        );

        document.getElementById("welcomeMessage").textContent =
            `Welcome back, ${user.firstName}`;

        document.getElementById("topbarUsername").textContent =
            `@${user.username}`;

        document.getElementById("profileAvatar").textContent =
            getInitials(user.firstName, user.lastName);

        document.getElementById("firstName").textContent =
            user.firstName;

        document.getElementById("lastName").textContent =
            user.lastName;

        document.getElementById("username").textContent =
            user.username;

        document.getElementById("email").textContent =
            user.email;

        const adminDashboardLink =
            document.getElementById("adminDashboardLink");

        if (adminDashboardLink && user.role === "ADMIN") {
            adminDashboardLink.style.display = "flex";
        }

    } catch (error) {
        dashboardMessage.style.color = "#dc2626";
        dashboardMessage.textContent = error.message;
    }
}

if (changePasswordButton) {
    changePasswordButton.addEventListener("click", function () {
        dashboardMessage.style.color = "#64748b";
        dashboardMessage.textContent =
            "Change password will be added next.";
    });
}

const deleteModal =
    document.getElementById("deleteModal");

const cancelDeleteButton =
    document.getElementById("cancelDeleteButton");

const confirmDeleteButton =
    document.getElementById("confirmDeleteButton");

function openDeleteModal() {
    deleteModal.classList.add("open");
    deleteModal.setAttribute("aria-hidden", "false");

    confirmDeleteButton.focus();
}

function closeDeleteModal() {
    deleteModal.classList.remove("open");
    deleteModal.setAttribute("aria-hidden", "true");

    deleteAccountButton.focus();
}

if (deleteAccountButton) {
    deleteAccountButton.addEventListener(
        "click",
        openDeleteModal
    );
}

if (cancelDeleteButton) {
    cancelDeleteButton.addEventListener(
        "click",
        closeDeleteModal
    );
}

if (deleteModal) {
    deleteModal.addEventListener(
        "click",
        function (event) {
            if (event.target === deleteModal) {
                closeDeleteModal();
            }
        }
    );
}

document.addEventListener("keydown", function (event) {
    if (
        event.key === "Escape" &&
        deleteModal.classList.contains("open")
    ) {
        closeDeleteModal();
    }
});

if (confirmDeleteButton) {
    confirmDeleteButton.addEventListener(
        "click",
        async function () {
            confirmDeleteButton.disabled = true;
            confirmDeleteButton.textContent = "Deleting...";

            try {
                await apiRequest("/users/me", {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                showToast(
                    "Your account has been deleted.",
                    "success"
                );

                clearSession();

                setTimeout(() => {
                    window.location.href = "index.html";
                }, 900);

            } catch (error) {
                showToast(
                    error.message,
                    "error"
                );

                confirmDeleteButton.disabled = false;
                confirmDeleteButton.textContent =
                    "Delete Account";
            }
        }
    );
}

loadDashboard();