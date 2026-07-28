const loginPasswordToggle =
    document.getElementById("showLoginPassword");

if (loginPasswordToggle) {
    loginPasswordToggle.addEventListener("change", function () {
        const passwordInput =
            document.getElementById("loginPassword");

        passwordInput.type =
            this.checked ? "text" : "password";
    });
}

const registerPasswordToggle =
    document.getElementById("showRegisterPasswords");

if (registerPasswordToggle) {
    registerPasswordToggle.addEventListener("change", function () {
        const password =
            document.getElementById("password");

        const confirmPassword =
            document.getElementById("confirmPassword");

        const inputType =
            this.checked ? "text" : "password";

        password.type = inputType;
        confirmPassword.type = inputType;
    });
}