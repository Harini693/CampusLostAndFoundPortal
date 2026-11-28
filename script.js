
document.addEventListener("DOMContentLoaded", function () {

    const loginLink = document.getElementById("loginLink");
    const welcomeUser = document.getElementById("welcomeUser");
    const logoutBtn = document.getElementById("logoutBtn");

    const reportModal = document.getElementById("reportModal");
    const detailsModal = document.getElementById("detailsModal");
    const reportForm = document.getElementById("reportForm");

    const searchInput = document.getElementById("searchInput");
    const categorySelect = document.getElementById("categorySelect");
    const searchButton = document.getElementById("searchButton");
    const searchMessage = document.getElementById("searchMessage");

    const itemPhoto = document.getElementById("itemPhoto");
    const photoPreview = document.getElementById("photoPreview");

    let selectedPhoto = "";

    // LOGIN STATUS

    function updateLoginStatus() {

        const user = sessionStorage.getItem("campusFindUser");

        if (user) {
            loginLink.hidden = true;
            welcomeUser.hidden = false;
            logoutBtn.hidden = false;

            welcomeUser.textContent = "Hi, " + user;
        } else {
            loginLink.hidden = false;
            welcomeUser.hidden = true;
            logoutBtn.hidden = true;
        }
    }

    updateLoginStatus();

    // LOGOUT

    logoutBtn.addEventListener("click", function () {

        sessionStorage.removeItem("campusFindUser");

        alert("You have successfully logged out!");

        window.location.href = "index.html";
    });

    // OPEN REPORT

    window.openReport = function (type) {

        if (!sessionStorage.getItem("campusFindUser")) {

            alert("Please login before reporting an item.");

            window.location.href = "login.html";

            return;
        }

        reportForm.reset();

        selectedPhoto = "";
        photoPreview.innerHTML = "";

        document.getElementById("formMessage").textContent = "";

        document.getElementById("reportType").value = type;

        document.getElementById("reportTitle").textContent =
            "Report " + type + " Item";

        reportModal.classList.add("show");
    };

    // CLOSE MODAL

    window.closeModal = function (modalId) {

        document.getElementById(modalId).classList.remove("show");
    };

    // IMAGE PREVIEW

    itemPhoto.addEventListener("change", function () {

        const file = itemPhoto.files[0];

        selectedPhoto = "";
        photoPreview.innerHTML = "";

        if (!file) return;

        if (!file.type.startsWith("image/")) {

            alert("Please select an image file.");

            itemPhoto.value = "";

            return;
        }

        if (file.size > 5 * 1024 * 1024) {

            alert("Image must be below 5 MB.");

            itemPhoto.value = "";

            return;
        }

        const reader = new FileReader();

        reader.onload = function (event) {

            selectedPhoto = event.target.result;

            const preview = document.createElement("img");

            preview.src = selectedPhoto;
            preview.alt = "Selected item photo";

            photoPreview.innerHTML = "";
            photoPreview.appendChild(preview);
        };

        reader.readAsDataURL(file);
    });

    // SUBMIT REPORT

    reportForm.addEventListener("submit", function (event) {

        event.preventDefault();

        if (!sessionStorage.getItem("campusFindUser")) {

            alert("Please login first.");

            window.location.href = "login.html";

            return;
        }

        const type = document.getElementById("reportType").value;
        const name = document.getElementById("itemName").value.trim();
        const category = document.getElementById("itemCategory").value;
        const location = document.getElementById("itemLocation").value.trim();
        const date = document.getElementById("itemDate").value;

        if (!name || !category || !location || !date) {

            document.getElementById("formMessage").textContent =
                "Please fill in all required fields.";

            return;
        }

        const grid = document.getElementById(
            type === "Lost" ? "lostGrid" : "foundGrid"
        );

        const card = document.createElement("article");

        card.className = "item-card";
        card.dataset.category = category;

        const art = document.createElement("div");

        art.className = "item-art";

        if (selectedPhoto) {

            art.classList.add("uploaded-art");

            const image = document.createElement("img");

            image.src = selectedPhoto;
            image.alt = name;

            art.appendChild(image);

        } else {

            art.textContent = "NO PHOTO";
            art.style.color = "#999";
            art.style.fontSize = "11px";
        }

        const details = document.createElement("div");

        details.className = "item-details";

        const status = document.createElement("span");

        status.className = "status " +
            (type === "Lost" ? "lost-status" : "found-status");

        status.textContent = type.toUpperCase();

        const heading = document.createElement("h3");

        heading.textContent = name;

        const info = document.createElement("p");

        info.textContent = category + " · " + location;

        const viewButton = document.createElement("button");

        viewButton.className = "view-btn";
        viewButton.textContent = "View Details";

        viewButton.addEventListener("click", function () {
            window.viewDetails(viewButton);
        });

        details.append(status, heading, info, viewButton);

        card.append(art, details);

        grid.prepend(card);

        reportModal.classList.remove("show");

        reportForm.reset();

        selectedPhoto = "";
        photoPreview.innerHTML = "";

        alert("Your " + type.toLowerCase() +
            " item report was submitted successfully!");

        card.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    });

    // VIEW ITEM DETAILS

    window.viewDetails = function (button) {

        const card = button.closest(".item-card");

        const name = card.querySelector("h3").textContent;

        const info = card.querySelector(".item-details p").textContent;

        const status = card.querySelector(".status").textContent;

        const image = card.querySelector(".item-art img");

        const detailsBody = document.getElementById("detailsBody");

        detailsBody.innerHTML = "";

        const title = document.createElement("h2");

        title.textContent = name;

        const statusText = document.createElement("p");

        statusText.textContent = "Status: " + status;

        const infoText = document.createElement("p");

        infoText.textContent = "Location and Category: " + info;

        detailsBody.append(title, statusText, infoText);

        if (image && image.src) {

            const photo = document.createElement("img");

            photo.src = image.src;
            photo.alt = name;
            photo.className = "detail-photo";

            detailsBody.appendChild(photo);
        }

        detailsModal.classList.add("show");
    };

    // SEARCH AND FILTER

    function searchItems() {

        const keyword = searchInput.value.trim().toLowerCase();

        const category = categorySelect.value;

        const cards = document.querySelectorAll(".item-card");

        let count = 0;

        cards.forEach(function (card) {

            const text = card.textContent.toLowerCase();

            const cardCategory = card.dataset.category;

            const matchesText = text.includes(keyword);

            const matchesCategory =
                category === "all" || cardCategory === category;

            const visible = matchesText && matchesCategory;

            card.style.display = visible ? "" : "none";

            if (visible) count++;
        });

        searchMessage.textContent = count === 0
            ? "No matching items found."
            : count + " matching item(s) found.";
    }

    searchButton.addEventListener("click", searchItems);

    searchInput.addEventListener("input", searchItems);

    categorySelect.addEventListener("change", searchItems);

    // IMAGE FALLBACK

    document.querySelectorAll(".item-art img, .hero-art img")
        .forEach(function (image) {

            image.addEventListener("error", function () {

                if (image.dataset.failed) return;

                image.dataset.failed = "true";
                image.style.display = "none";

                const message = document.createElement("span");

                message.className = "image-fallback";
                message.textContent = image.alt || "Image unavailable";

                image.parentElement.appendChild(message);
            });
        });

    // CLOSE MODALS WHEN CLICKING OUTSIDE

    [reportModal, detailsModal].forEach(function (modal) {

        modal.addEventListener("click", function (event) {

            if (event.target === modal) {
                modal.classList.remove("show");
            }
        });
    });

    // ESCAPE KEY

    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {

            reportModal.classList.remove("show");

            detailsModal.classList.remove("show");
        }
    });

});
