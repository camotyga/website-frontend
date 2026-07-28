const registerForm =
    document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener(
        "submit",
        async function (event) {
            event.preventDefault();

            const firstName =
                document.getElementById("firstName").value.trim();

            const lastName =
                document.getElementById("lastName").value.trim();

            const username =
                document.getElementById("username").value.trim();

            const email =
                document.getElementById("email").value.trim();

            const password =
                document.getElementById("password").value;

            const confirmPassword =
                document.getElementById("confirmPassword").value;

            const message =
                document.getElementById("registerMessage");

            const registerButton =
                document.getElementById("registerButton");

            message.style.color = "#dc2626";
            message.textContent = "";

            if (
                !firstName ||
                !lastName ||
                !username ||
                !email ||
                !password ||
                !confirmPassword
            ) {
                message.textContent =
                    "Please complete every field.";

                return;
            }

            if (username.length < 3 || username.length > 20) {
                message.textContent =
                    "Username must be between 3 and 20 characters.";

                return;
            }

            if (!isValidEmail(email)) {
                message.textContent =
                    "Enter a valid email address.";

                return;
            }

            if (!isStrongPassword(password)) {
                message.textContent =
                    "Password must be at least 8 characters and include an uppercase letter, number and special character.";

                return;
            }

            if (password !== confirmPassword) {
                message.textContent =
                    "Passwords do not match.";

                return;
            }

            registerButton.disabled = true;
            registerButton.textContent = "Creating account...";

            try {
                await apiRequest("/auth/register", {
                    method: "POST",

                    body: JSON.stringify({
                        firstName,
                        lastName,
                        username,
                        email,
                        password
                    })
                });

                showToast("Account created successfully!", "success");

                message.style.color = "#16a34a";
                message.textContent =
                    "Redirecting to login...";

                registerForm.reset();

                setTimeout(() => {
                    window.location.href = "index.html";
                }, 1400);

            } catch (error) {
                showToast(error.message, "error");
                message.textContent = error.message;

            } finally {
                registerButton.disabled = false;
                registerButton.textContent = "Create Account";
            }
        }
    );
}