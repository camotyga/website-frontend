const API_URL =
    "http://localhost:8080/api/admin/audit-logs";

const auditLogsTableBody =
    document.getElementById("auditLogsTableBody");

const auditSearch =
    document.getElementById("auditSearch");

const actionFilter =
    document.getElementById("actionFilter");

const sortOrder =
    document.getElementById("sortOrder");

let auditLogs = [];

const pageSize =
    document.getElementById("pageSize");

const previousPageButton =
    document.getElementById("previousPageButton");

const nextPageButton =
    document.getElementById("nextPageButton");

const paginationInfo =
    document.getElementById("paginationInfo");

const currentPageDisplay =
    document.getElementById("currentPageDisplay");

let currentPage = 1;
let filteredAuditLogs = [];

async function loadAuditLogs() {

    try {

        const token =
            localStorage.getItem("token");

        if (!token) {
            window.location.href = "login.html";
            return;
        }

        const response = await fetch(API_URL, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (response.status === 401 || response.status === 403) {
            localStorage.removeItem("token");
            window.location.href = "login.html";
            return;
        }

        if (!response.ok) {
            throw new Error(
                "Unable to load audit logs."
            );
        }

        auditLogs =
            await response.json();

        updateSummary(auditLogs);
        applyAuditFilters();

    } catch (error) {

        console.error(error);

        auditLogsTableBody.innerHTML = `
            <tr>
                <td colspan="4">
                    ${error.message}
                </td>
            </tr>
        `;

    }
}

function displayAuditLogs(auditLogs) {

    if (auditLogs.length === 0) {

        auditLogsTableBody.innerHTML = `
            <tr>
                <td colspan="4">
                    No audit logs found.
                </td>
            </tr>
        `;

        return;
    }

    auditLogsTableBody.innerHTML =
        auditLogs.map(log => {

            const formattedDate =
                new Date(log.createdAt)
                    .toLocaleString();

            const formattedAction =
                log.action
                    .replaceAll("_", " ")
                    .toLowerCase()
                    .replace(
                        /\b\w/g,
                        letter =>
                            letter.toUpperCase()
                    );

            return `
                <tr>
                    <td>${formattedDate}</td>

                    <td>${log.adminUsername}</td>

                    <td>
                        <span class="audit-action ${log.action.toLowerCase().replaceAll("_", "-")}">
                            ${formattedAction}
                        </span>
                    </td>

                    <td>
                        ${log.targetUsername || "—"}
                    </td>
                </tr>
            `;

        }).join("");
}

function updateSummary(logs) {

    document.getElementById("totalLogs").textContent =
        logs.length;

    document.getElementById("promotionCount").textContent =
        logs.filter(log => log.action === "PROMOTED_USER").length;

    document.getElementById("deletionCount").textContent =
        logs.filter(log => log.action === "DELETED_USER").length;

    document.getElementById("disabledCount").textContent =
        logs.filter(log => log.action === "DISABLED_USER").length;

}

function applyAuditFilters() {

    const searchTerm =
        auditSearch.value
            .trim()
            .toLowerCase();

    const selectedAction =
        actionFilter.value;

    filteredAuditLogs =
        auditLogs.filter(log => {

            const adminUsername =
                (log.adminUsername || "")
                    .toLowerCase();

            const action =
                (log.action || "")
                    .toLowerCase();

            const targetUsername =
                (log.targetUsername || "")
                    .toLowerCase();

            const matchesSearch =
                adminUsername.includes(searchTerm)
                ||
                action.includes(searchTerm)
                ||
                targetUsername.includes(searchTerm);

            const matchesAction =
                selectedAction === "ALL"
                ||
                log.action === selectedAction;

            return matchesSearch && matchesAction;
        });

    filteredAuditLogs.sort(
        (firstLog, secondLog) => {

            const firstDate =
                new Date(firstLog.createdAt);

            const secondDate =
                new Date(secondLog.createdAt);

            if (sortOrder.value === "OLDEST") {
                return firstDate - secondDate;
            }

            return secondDate - firstDate;
        }
    );

    currentPage = 1;

    displayCurrentPage();
}

function displayCurrentPage() {

    const selectedPageSize =
        Number(pageSize.value);

    const totalLogs =
        filteredAuditLogs.length;

    const totalPages =
        Math.max(
            1,
            Math.ceil(totalLogs / selectedPageSize)
        );

    if (currentPage > totalPages) {
        currentPage = totalPages;
    }

    const startIndex =
        (currentPage - 1) * selectedPageSize;

    const endIndex =
        startIndex + selectedPageSize;

    const pageLogs =
        filteredAuditLogs.slice(
            startIndex,
            endIndex
        );

    displayAuditLogs(pageLogs);

    const firstShown =
        totalLogs === 0
            ? 0
            : startIndex + 1;

    const lastShown =
        Math.min(
            endIndex,
            totalLogs
        );

    paginationInfo.textContent =
        `Showing ${firstShown}–${lastShown} of ${totalLogs} logs`;

    currentPageDisplay.textContent =
        `Page ${currentPage} of ${totalPages}`;

    previousPageButton.disabled =
        currentPage === 1;

    nextPageButton.disabled =
        currentPage === totalPages
        ||
        totalLogs === 0;
}

auditSearch.addEventListener(
    "input",
    applyAuditFilters
);

actionFilter.addEventListener(
    "change",
    applyAuditFilters
);

sortOrder.addEventListener(
    "change",
    applyAuditFilters
);

pageSize.addEventListener(
    "change",
    () => {

        currentPage = 1;

        displayCurrentPage();
    }
);

previousPageButton.addEventListener(
    "click",
    () => {

        if (currentPage > 1) {

            currentPage--;

            displayCurrentPage();
        }
    }
);

nextPageButton.addEventListener(
    "click",
    () => {

        const selectedPageSize =
            Number(pageSize.value);

        const totalPages =
            Math.ceil(
                filteredAuditLogs.length /
                selectedPageSize
            );

        if (currentPage < totalPages) {

            currentPage++;

            displayCurrentPage();
        }
    }
);

loadAuditLogs();