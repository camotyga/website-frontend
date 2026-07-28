function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isStrongPassword(password) {
    return (
        password.length >= 8 &&
        /[A-Z]/.test(password) &&
        /\d/.test(password) &&
        /[!@#$%^&*(),.?":{}|<>]/.test(password)
    );
}

const registrationPassword =
    document.getElementById("password");

if (registrationPassword) {
    registrationPassword.addEventListener("input", function () {
        const password = this.value;

        const strengthBar =
            document.getElementById("strengthBar");

        const strengthText =
            document.getElementById("strengthText");

        let strength = 0;

        if (password.length >= 8) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/\d/.test(password)) strength++;
        if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
            strength++;
        }

        const levels = [
            {
                width: "0%",
                label: "",
                color: "#cbd5e1"
            },
            {
                width: "25%",
                label: "Weak",
                color: "#dc2626"
            },
            {
                width: "50%",
                label: "Fair",
                color: "#f97316"
            },
            {
                width: "75%",
                label: "Good",
                color: "#eab308"
            },
            {
                width: "100%",
                label: "Strong",
                color: "#16a34a"
            }
        ];

        const level = levels[strength];

        strengthBar.style.width = level.width;
        strengthBar.style.background = level.color;
        strengthText.textContent = level.label;
    });
}