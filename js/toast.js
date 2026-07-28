/**
 * @typedef {"success" | "error" | "info"} ToastType
 */

/**
 * Gets or creates the toast container.
 *
 * @returns {HTMLDivElement}
 */
function getToastContainer() {
    let container = document.querySelector(".toast-container");

    if (!(container instanceof HTMLDivElement)) {
        container = document.createElement("div");
        container.className = "toast-container";

        document.body.appendChild(container);
    }

    return container;
}

/**
 * Displays a toast notification.
 *
 * @param {string} message
 * @param {ToastType} type
 * @param {string} title
 * @param {number} duration
 */
function showToast(
    message,
    type = "info",
    title = "",
    duration = 3000
) {
    const container = getToastContainer();

    const toast = document.createElement("div");
    toast.className = `toast ${type}`;

    /** @type {Record<ToastType, string>} */
    const icons = {
        success: "✓",
        error: "!",
        info: "i"
    };

    /** @type {Record<ToastType, string>} */
    const defaultTitles = {
        success: "Success",
        error: "Error",
        info: "Notice"
    };

    toast.innerHTML = `
        <span class="toast-icon">
            ${icons[type]}
        </span>

        <div class="toast-content">
            <strong class="toast-title">
                ${title || defaultTitles[type]}
            </strong>

            <p class="toast-message"></p>
        </div>

        <button
            type="button"
            class="toast-close"
            aria-label="Close notification"
        >
            ×
        </button>
    `;

    const messageElement =
        toast.querySelector(".toast-message");

    if (messageElement) {
        messageElement.textContent = message;
    }

    const closeButton =
        toast.querySelector(".toast-close");

    const closeToast = () => {
        if (toast.classList.contains("hide")) {
            return;
        }

        toast.classList.add("hide");

        setTimeout(() => {
            toast.remove();
        }, 250);
    };

    if (closeButton) {
        closeButton.addEventListener(
            "click",
            closeToast
        );
    }

    container.appendChild(toast);

    setTimeout(closeToast, duration);
}