const API_URL = "http://localhost:8080/api/admin/users";

const usersTableBody = document.getElementById("usersTableBody");
const totalUsersElement = document.getElementById("totalUsers");
const totalAdminsElement = document.getElementById("totalAdmins");
const totalNormalUsersElement =
    document.getElementById("totalNormalUsers");
const userSearch = document.getElementById("userSearch");
const roleFilter = document.getElementById("roleFilter");
const sortUsers = document.getElementById("sortUsers");
const logoutButton = document.getElementById("logoutButton");
const deleteModal =
    document.getElementById("deleteModal");

const deleteModalMessage =
    document.getElementById("deleteModalMessage");

const cancelDeleteButton =
    document.getElementById("cancelDeleteButton");

const confirmDeleteButton =
    document.getElementById("confirmDeleteButton");

let selectedUserId = null;
let selectedUsername = null;

const usersPageSize =
    document.getElementById("usersPageSize");

const previousUsersPageButton =
    document.getElementById(
        "previousUsersPageButton"
    );

const nextUsersPageButton =
    document.getElementById(
        "nextUsersPageButton"
    );

const usersPaginationInfo =
    document.getElementById(
        "usersPaginationInfo"
    );

const currentUsersPageDisplay =
    document.getElementById(
        "currentUsersPageDisplay"
    );

let currentUsersPage = 1;
let filteredUsers = [];

let users = [];

let registrationChart;
let roleChart;
let statusChart;

document.addEventListener("DOMContentLoaded", () => {
    loadUsers();
});

async function loadUsers() {
    const token = localStorage.getItem("token");

    if (!token) {
        window.location.href = "index.html";
        return;
    }

    try {
        const response = await fetch(API_URL, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: "application/json"
            }
        });

        if (response.status === 401) {
            localStorage.removeItem("token");
            localStorage.removeItem("currentUser");

            showToast("Your session has expired.", "error");

            setTimeout(() => {
                window.location.href = "index.html";
            }, 1200);

            return;
        }

        if (response.status === 403) {
            showToast(
                "You do not have permission to view this page.",
                "error"
            );

            setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 1200);

            return;
        }

        if (!response.ok) {
            throw new Error("Failed to load users.");
        }

        users = await response.json();

        updateSummary(users);
        updateAnalyticsCharts(users);
        applyFilters();

    } catch (error) {
        console.error(error);

        usersTableBody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-message">
                    Unable to load users.
                </td>
            </tr>
        `;

        showToast(error.message, "error");
    }
}

function displayUsers(userList) {
    usersTableBody.innerHTML = "";

    if (userList.length === 0) {
        usersTableBody.innerHTML = `
            <tr>
                <td colspan="7" class="empty-message">
                    No users found.
                </td>
            </tr>
        `;

        return;
    }

    userList.forEach(user => {
        const row = document.createElement("tr");

        const roleClass =
            user.role === "ADMIN"
                ? "role-admin"
                : "role-user";

        row.innerHTML = `
            <td>${escapeHtml(user.id)}</td>
            <td>
                ${escapeHtml(user.firstName)}
                ${escapeHtml(user.lastName)}
            </td>
            <td>${escapeHtml(user.username)}</td>
            <td>${escapeHtml(user.email)}</td>
            <td>
                <span class="role-badge ${roleClass}">
                    ${escapeHtml(user.role)}
                </span>
            </td>
            <td>
                <span class="${user.enabled ? "status-active" : "status-disabled"}">
                    ${user.enabled ? "Active" : "Disabled"}
                </span>
            </td>
            <td>
                ${
                    user.username ===
                    JSON.parse(localStorage.getItem("currentUser"))?.username
                        ? `
                            <span class="current-user-label">
                                Current User
                            </span>
                        `
                        : `
                            <button
                                class="role-action-button"
                                data-id="${user.id}"
                                data-role="${
                                    user.role === "ADMIN"
                                        ? "USER"
                                        : "ADMIN"
                                }"
                            >
                                ${
                                    user.role === "ADMIN"
                                        ? "Demote"
                                        : "Promote"
                                }
                            </button>

                            <button
                                class="enable-user-button ${user.enabled ? "disable-button" : "enable-button"}"
                                data-user-id="${user.id}"
                                data-enabled="${user.enabled}">
                                ${user.enabled ? "Disable" : "Enable"}
                            </button>

                            <button
                                class="delete-user-button"
                                data-id="${user.id}"
                                data-username="${user.username}"
                            >
                                Delete
                            </button>
                        `
                }
            </td>
        `;

        usersTableBody.appendChild(row);
    });
}

usersTableBody.addEventListener("click", async event => {
   const roleButton = event.target.closest(".role-action-button");

    if (!roleButton) {
        return;
    }

    const userId = roleButton.dataset.id;
    const newRole = roleButton.dataset.role;
    const token = localStorage.getItem("token");

    roleButton.disabled = true;
    roleButton.textContent = "Updating...";

    try {
        const response = await fetch(
            `${API_URL}/${userId}/role`,
            {
                method: "PUT",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    role: newRole
                })
            }
        );

        if (!response.ok) {
            throw new Error("Unable to update user role.");
        }

        const updatedUser = await response.json();

        const index = users.findIndex(
            user => String(user.id) === String(userId)
        );

        if (index !== -1) {
            users[index] = updatedUser;
        }

        refreshDashboard();

        showToast(
            `User role changed to ${newRole}.`,
            "success"
        );

    } catch (error) {
        console.error(error);
        showToast(error.message, "error");

        roleButton.disabled = false;
        roleButton.textContent =
            newRole === "ADMIN"
                ? "Promote"
                : "Demote";
    }
});

usersTableBody.addEventListener("click", event => {

    const deleteButton = event.target.closest(".delete-user-button");

    if (!deleteButton) {
        return;
    }

    selectedUserId = deleteButton.dataset.id;
    selectedUsername = deleteButton.dataset.username;

    deleteModalMessage.textContent =
        `Are you sure you want to delete ${selectedUsername}? This action cannot be undone.`;

    deleteModal.classList.remove("hidden");

});

usersTableBody.addEventListener("click", async event => {

    const enableButton =
        event.target.closest(".enable-user-button");

    if (!enableButton) {
        return;
    }

    const userId =
        enableButton.dataset.userId;

    const enabled =
        enableButton.dataset.enabled === "true";

    try {
        const token =
            localStorage.getItem("token");

        const response = await fetch(
            `${API_URL}/${userId}/enabled?enabled=${!enabled}`,
            {
                method: "PATCH",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (!response.ok) {
            const errorText =
                await response.text();

            let errorMessage =
                `Failed to update user status. Status: ${response.status}`;

            try {
                const errorData =
                    JSON.parse(errorText);

                errorMessage =
                    errorData.message || errorMessage;
            } catch {
                if (errorText) {
                    errorMessage = errorText;
                }
            }

            throw new Error(errorMessage);
        }

        const user = users.find(
            user =>
                String(user.id) === String(userId)
        );

        if (user) {
            user.enabled = !enabled;
        }

        refreshDashboard();

        showToast(
            enabled
                ? "User has been disabled."
                : "User has been enabled.",
            "success"
        );

    } catch (error) {
        console.error(error);

        showToast(
            error.message ||
            "Failed to update user status.",
            "error"
        );
    }
});

confirmDeleteButton.addEventListener("click", async () => {

    if (!selectedUserId) {
        return;
    }

    const token = localStorage.getItem("token");

    const response = await fetch(`${API_URL}/${selectedUserId}`, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    if (!response.ok) {
        showToast("Unable to delete user.", "error");
        return;
    }

    showToast(`${selectedUsername} deleted successfully.`, "success");

    users = users.filter(user =>
        String(user.id) !== String(selectedUserId)
    );

    refreshDashboard();

    deleteModal.classList.add("hidden");

    selectedUserId = null;
    selectedUsername = null;
});

cancelDeleteButton.addEventListener("click", () => {

    deleteModal.classList.add("hidden");

    selectedUserId = null;
    selectedUsername = null;

});

function updateSummary(userList) {
    const adminCount = userList.filter(
        user => user.role === "ADMIN"
    ).length;

    const normalUserCount = userList.filter(
        user => user.role === "USER"
    ).length;

    totalUsersElement.textContent = userList.length;
    totalAdminsElement.textContent = adminCount;
    totalNormalUsersElement.textContent = normalUserCount;
}

function updateAnalyticsCharts(users) {

    createRegistrationChart(users);
    createRoleChart(users);
    createStatusChart(users);
}

function createRoleChart(users) {

    const roleCounts = {
        ADMIN: 0,
        USER: 0
    };

    users.forEach(user => {

        const role = user.role || "USER";

        if (roleCounts[role] === undefined) {
            roleCounts[role] = 0;
        }

        roleCounts[role]++;
    });

    const chartCanvas =
        document.getElementById("roleChart");

    if (!chartCanvas) {
        return;
    }

    if (roleChart) {
        roleChart.destroy();
    }

    roleChart = new Chart(chartCanvas, {

        type: "pie",

        data: {
            labels: Object.keys(roleCounts),

            datasets: [
                {
                    data: Object.values(roleCounts),

                    backgroundColor: [
                        "#6c63ff",
                        "#22c55e",
                        "#f59e0b",
                        "#ef4444"
                    ],

                    borderWidth: 0
                }
            ]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    position: "bottom",

                    labels: {
                        usePointStyle: true,
                        padding: 18
                    }
                }
            }
        }
    });
}

function createStatusChart(users) {

    const activeUsers =
        users.filter(user => user.enabled).length;

    const disabledUsers =
        users.filter(user => !user.enabled).length;

    const chartCanvas =
        document.getElementById("statusChart");

    if (!chartCanvas) {
        return;
    }

    if (statusChart) {
        statusChart.destroy();
    }

    statusChart = new Chart(chartCanvas, {

        type: "doughnut",

        data: {
            labels: [
                "Active",
                "Disabled"
            ],

            datasets: [
                {
                    data: [
                        activeUsers,
                        disabledUsers
                    ],

                    backgroundColor: [
                        "#22c55e",
                        "#ef4444"
                    ],

                    borderWidth: 0,

                    hoverOffset: 6
                }
            ]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            cutout: "68%",

            plugins: {
                legend: {
                    position: "bottom",

                    labels: {
                        usePointStyle: true,
                        padding: 18
                    }
                }
            }
        }
    });
}

function createRegistrationChart(users) {

    const labels = [];
    const registrationCounts = [];

    const today = new Date();

    for (let dayOffset = 6; dayOffset >= 0; dayOffset--) {

        const date = new Date(today);

        date.setDate(
            today.getDate() - dayOffset
        );

        date.setHours(0, 0, 0, 0);

        const nextDate = new Date(date);

        nextDate.setDate(
            date.getDate() + 1
        );

        const formattedLabel =
            date.toLocaleDateString(
                "en-US",
                {
                    month: "short",
                    day: "numeric"
                }
            );

        const count =
            users.filter(user => {

                if (!user.createdAt) {
                    return false;
                }

                const createdDate =
                    new Date(user.createdAt);

                return (
                    createdDate >= date &&
                    createdDate < nextDate
                );
            }).length;

        labels.push(formattedLabel);
        registrationCounts.push(count);
    }

    const chartCanvas =
        document.getElementById(
            "registrationChart"
        );

    if (!chartCanvas) {
        return;
    }

    if (registrationChart) {
        registrationChart.destroy();
    }

    registrationChart =
        new Chart(chartCanvas, {

            type: "line",

            data: {
                labels: labels,

                datasets: [
                    {
                        label: "New users",

                        data:
                            registrationCounts,

                        borderColor:
                            "#6c63ff",

                        backgroundColor:
                            "rgba(108, 99, 255, 0.12)",

                        fill: true,

                        tension: 0.35,

                        pointRadius: 4,

                        pointHoverRadius: 6
                    }
                ]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                scales: {
                    y: {
                        beginAtZero: true,

                        ticks: {
                            precision: 0
                        },

                        grid: {
                            color:
                                "rgba(148, 163, 184, 0.18)"
                        }
                    },

                    x: {
                        grid: {
                            display: false
                        }
                    }
                },

                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
}

function applyFilters() {

    // Start with a fresh copy of all users
    filteredUsers = [...users];

    // Search
    const searchText =
        userSearch.value
            .toLowerCase()
            .trim();

    if (searchText) {

        filteredUsers =
            filteredUsers.filter(user => {

                const fullName =
                    `${user.firstName || ""} ${user.lastName || ""}`
                        .toLowerCase();

                const username =
                    (user.username || "")
                        .toLowerCase();

                const email =
                    (user.email || "")
                        .toLowerCase();

                return (
                    fullName.includes(searchText) ||
                    username.includes(searchText) ||
                    email.includes(searchText)
                );
            });
    }

    // Role filter
    if (roleFilter.value !== "ALL") {

        filteredUsers =
            filteredUsers.filter(
                user =>
                    user.role === roleFilter.value
            );
    }

    // Status filter
    // Keep this section only if your page has a statusFilter dropdown.
    if (
        typeof statusFilter !== "undefined" &&
        statusFilter.value !== "ALL"
    ) {

        filteredUsers =
            filteredUsers.filter(user => {

                if (statusFilter.value === "ACTIVE") {
                    return user.enabled;
                }

                if (statusFilter.value === "DISABLED") {
                    return !user.enabled;
                }

                return true;
            });
    }

    // Sorting
    switch (sortUsers.value) {

        case "id-asc":
            filteredUsers.sort(
                (a, b) => a.id - b.id
            );
            break;

        case "id-desc":
            filteredUsers.sort(
                (a, b) => b.id - a.id
            );
            break;

        case "name-asc":
            filteredUsers.sort((a, b) =>
                `${a.firstName || ""} ${a.lastName || ""}`
                    .localeCompare(
                        `${b.firstName || ""} ${b.lastName || ""}`
                    )
            );
            break;

        case "name-desc":
            filteredUsers.sort((a, b) =>
                `${b.firstName || ""} ${b.lastName || ""}`
                    .localeCompare(
                        `${a.firstName || ""} ${a.lastName || ""}`
                    )
            );
            break;

        case "email-asc":
            filteredUsers.sort((a, b) =>
                (a.email || "")
                    .localeCompare(b.email || "")
            );
            break;

        case "email-desc":
            filteredUsers.sort((a, b) =>
                (b.email || "")
                    .localeCompare(a.email || "")
            );
            break;
    }

    // Return to page 1 whenever search, filter or sorting changes
    currentUsersPage = 1;

    // Keep the summary based on all users
    updateSummary(users);

    // Display only the users belonging to the current page
    displayCurrentUsersPage();
}

function displayCurrentUsersPage() {

    const selectedPageSize =
        Number(usersPageSize.value);

    const totalUsers =
        filteredUsers.length;

    const totalPages =
        Math.max(
            1,
            Math.ceil(
                totalUsers / selectedPageSize
            )
        );

    if (currentUsersPage > totalPages) {
        currentUsersPage = totalPages;
    }

    const startIndex =
        (currentUsersPage - 1)
        *
        selectedPageSize;

    const endIndex =
        startIndex + selectedPageSize;

    const pageUsers =
        filteredUsers.slice(
            startIndex,
            endIndex
        );

    displayUsers(pageUsers);

    const firstShown =
        totalUsers === 0
            ? 0
            : startIndex + 1;

    const lastShown =
        Math.min(
            endIndex,
            totalUsers
        );

    usersPaginationInfo.textContent =
        `Showing ${firstShown}–${lastShown} of ${totalUsers} users`;

    currentUsersPageDisplay.textContent =
        `Page ${currentUsersPage} of ${totalPages}`;

    previousUsersPageButton.disabled =
        currentUsersPage === 1;

    nextUsersPageButton.disabled =
        currentUsersPage === totalPages
        ||
        totalUsers === 0;
}

userSearch.addEventListener("input", applyFilters);

roleFilter.addEventListener("change", applyFilters);

sortUsers.addEventListener("change", applyFilters);

logoutButton.addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("currentUser");
    localStorage.removeItem("loggedIn");

    showToast("You have been logged out.", "success");

    setTimeout(() => {
        window.location.href = "index.html";
    }, 800);
});

function escapeHtml(value) {
    const element = document.createElement("div");
    element.textContent = String(value ?? "");
    return element.innerHTML;
}

usersPageSize.addEventListener(
    "change",
    () => {

        currentUsersPage = 1;

        displayCurrentUsersPage();
    }
);

previousUsersPageButton.addEventListener(
    "click",
    () => {

        if (currentUsersPage > 1) {

            currentUsersPage--;

            displayCurrentUsersPage();
        }
    }
);

nextUsersPageButton.addEventListener(
    "click",
    () => {

        const selectedPageSize =
            Number(usersPageSize.value);

        const totalPages =
            Math.ceil(
                filteredUsers.length
                /
                selectedPageSize
            );

        if (currentUsersPage < totalPages) {

            currentUsersPage++;

            displayCurrentUsersPage();
        }
    }
);

function refreshDashboard() {
    updateSummary(users);
    updateAnalyticsCharts(users);
    applyFilters();
}