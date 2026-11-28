
document.addEventListener("DOMContentLoaded", function () {

    const loginForm = document.getElementById("loginForm");

    const errorMessage = document.getElementById("loginError");

    const validUsername = "student";

    const validPassword = "campus123";

    // IF ALREADY LOGGED IN, OPEN HOMEPAGE

    if (sessionStorage.getItem("campusFindUser")) {

        window.location.replace("index.html");

        return;
    }

    // LOGIN VALIDATION

    loginForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const username =
            document.getElementById("username").value.trim();

        const password =
            document.getElementById("password").value;

        if (
            username === validUsername &&
            password === validPassword
        ) {

            sessionStorage.setItem("campusFindUser", username);

            errorMessage.textContent = "";

            window.location.href = "index.html";

        } else {

            errorMessage.textContent =
                "Invalid username or password. Please try again.";

        }

    });

});
