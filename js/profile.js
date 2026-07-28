const token = localStorage.getItem("token");

if (!token) {
    window.location.replace("index.html");
}

const profileForm =
    document.getElementById("profileForm");

const profileMessage =
    document.getElementById("profileMessage");

const saveProfileButton =
    document.getElementById("saveProfileButton");

let originalUsername = "";

async function initializeProfile() {
    try {
        const user = await apiRequest("/users/me", {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        originalUsername = user.username;

        document.getElementById("firstName").value =
            user.firstName;

        document.getElementById("lastName").value =
            user.lastName;

        document.getElementById("username").value =
            user.username;

        document.getElementById("email").value =
            user.email;

    } catch (error) {
        profileMessage.style.color = "#dc2626";
        profileMessage.textContent = error.message;
    }
}

if (profileForm) {
    profileForm.addEventListener(
        "submit",
        async function (event) {
            event.preventDefault();

            profileMessage.style.color = "#dc2626";
            profileMessage.textContent = "";

            const firstName =
                document.getElementById("firstName").value.trim();

            const lastName =
                document.getElementById("lastName").value.trim();

            const username =
                document.getElementById("username").value.trim();

            const email =
                document.getElementById("email").value.trim();

            if (!firstName || !lastName || !username || !email) {
                profileMessage.textContent =
                    "Please complete every field.";

                return;
            }

            saveProfileButton.disabled = true;
            saveProfileButton.textContent = "Saving...";

            try {
                const updatedUser =
                    await apiRequest("/users/me", {
                        method: "PUT",

                        headers: {
                            Authorization: `Bearer ${token}`
                        },

                        body: JSON.stringify({
                            firstName,
                            lastName,
                            username,
                            email
                        })
                    });

                localStorage.setItem(
                    "currentUser",
                    JSON.stringify(updatedUser)
                );

                profileMessage.style.color = "#16a34a";
                profileMessage.textContent =
                    "Profile updated successfully.";
                showToast("Profile updated successfully!", "success");

                if (originalUsername !== updatedUser.username) {
                    localStorage.removeItem("token");
                    localStorage.removeItem("currentUser");

                    profileMessage.textContent =
                        "Username updated. Please log in again.";

                    setTimeout(() => {
                        window.location.href = "index.html";
                    }, 1600);

                    return;
                }

                setTimeout(() => {
                    window.location.href = "dashboard.html";
                }, 1000);

            } catch (error) {
                showToast("Profile update failed.", "error");

                profileMessage.style.color = "#dc2626";
                profileMessage.textContent = error.message;

            } finally {
                saveProfileButton.disabled = false;
                saveProfileButton.textContent = "Save Changes";
            }
        }
    );
}

initializeProfile();