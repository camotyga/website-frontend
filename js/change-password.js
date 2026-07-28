const CHANGE_PASSWORD_URL =
    "http://localhost:8080/api/users/change-password";

const changePasswordForm =
    document.getElementById("changePasswordForm");

document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");

    if (!token) {
        window.location.href = "index.html";
    }

    setupPasswordToggles();
});

changePasswordForm.addEventListener("submit", async event => {
    event.preventDefault();

    const token = localStorage.getItem("token");

    const currentPassword =
        document.getElementById("currentPassword").value;

    const newPassword =
        document.getElementById("newPassword").value;

    const confirmPassword =
        document.getElementById("confirmPassword").value;

    if (newPassword !== confirmPassword) {
        showToast("New passwords do not match.", "error");
        return;
    }

    if (newPassword.length < 8) {
        showToast(
            "New password must be at least 8 characters.",
            "error"
        );
        return;
    }

    try {
        const response = await fetch(CHANGE_PASSWORD_URL, {
            method: "PUT",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
                Accept: "application/json"
            },
            body: JSON.stringify({
                currentPassword,
                newPassword
            })
        });

        let data = null;

        try {
            data = await response.json();
        } catch {
            data = null;
        }

        if (response.status === 401) {
            localStorage.removeItem("token");
            localStorage.removeItem("currentUser");

            showToast("Your session has expired.", "error");

            setTimeout(() => {
                window.location.href = "index.html";
            }, 1200);

            return;
        }

        if (!response.ok) {
            throw new Error(
                data?.message || "Unable to change password."
            );
        }

        showToast(
            data?.message || "Password changed successfully.",
            "success"
        );

        changePasswordForm.reset();

        localStorage.removeItem("token");
        localStorage.removeItem("currentUser");
        localStorage.removeItem("loggedIn");

        setTimeout(() => {
            window.location.href = "index.html";
        }, 1200);

    } catch (error) {
        showToast(error.message, "error");
    }
});

function setupPasswordToggles() {
    const buttons =
        document.querySelectorAll(".password-toggle");

    buttons.forEach(button => {
        button.addEventListener("click", () => {
            const targetId = button.dataset.target;
            const input = document.getElementById(targetId);

            if (input.type === "password") {
                input.type = "text";
                button.textContent = "Hide";
            } else {
                input.type = "password";
                button.textContent = "Show";
            }
        });
    });
}