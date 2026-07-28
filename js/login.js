const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const username =
            document.getElementById("loginUsername").value.trim();

        const password =
            document.getElementById("loginPassword").value;

        const message =
            document.getElementById("loginMessage");

        const loginButton =
            document.getElementById("loginButton");

        message.style.color = "#dc2626";
        message.textContent = "";

        if (!username || !password) {
            message.textContent =
                "Please enter your username and password.";
            return;
        }

        loginButton.disabled = true;
        loginButton.textContent = "Logging in...";

        try {
            const data = await apiRequest("/auth/login", {
                method: "POST",
                body: JSON.stringify({
                    username,
                    password
                })
            });

            localStorage.setItem("token", data.token);
            localStorage.setItem(
                "currentUser",
                JSON.stringify(data.user)
            );

            showToast("Login successful!", "success");

            if (data.user.role === "ADMIN") {
                window.location.href = "admin.html";
                return;
            }

            setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 600);

            
        } catch (error) {
            showToast(
                error.message ||"Invalid username or password.", "error");
        } finally {
            loginButton.disabled = false;
            loginButton.textContent = "Log In";
        }
    });
}