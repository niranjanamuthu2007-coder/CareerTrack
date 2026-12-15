(function () {
    "use strict";

    const sidebar = document.querySelector(".sidebar");
    const topbar = document.querySelector(".topbar");

    if (sidebar && topbar) {
        let menuButton = document.getElementById("mobileMenu");
        let overlay = document.getElementById("sidebarOverlay");
        const hasExistingMenuHandler = Boolean(menuButton);

        if (!menuButton) {
            menuButton = document.createElement("button");
            menuButton.type = "button";
            menuButton.className = "app-menu-toggle";
            menuButton.setAttribute("aria-label", "Open navigation");
            menuButton.textContent = "☰";
            topbar.insertBefore(menuButton, topbar.firstChild);
        }

        if (!overlay) {
            overlay = document.createElement("div");
            overlay.className = "app-sidebar-overlay";
            document.body.appendChild(overlay);
        }

        menuButton.setAttribute("aria-expanded", "false");

        const closeMenu = () => {
            sidebar.classList.remove("open");
            overlay.classList.remove("active");
            menuButton.setAttribute("aria-expanded", "false");
        };

        if (!hasExistingMenuHandler) {
            menuButton.addEventListener("click", () => {
                const isOpen = sidebar.classList.toggle("open");
                overlay.classList.toggle("active", isOpen);
                menuButton.setAttribute("aria-expanded", String(isOpen));
            });

            overlay.addEventListener("click", closeMenu);
        }
        sidebar.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", closeMenu);
        });
    }

    const toast = document.createElement("div");
    toast.className = "app-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);

    let toastTimer;
    const showToast = (message) => {
        window.clearTimeout(toastTimer);
        toast.textContent = message;
        toast.classList.add("show");
        toastTimer = window.setTimeout(() => {
            toast.classList.remove("show");
        }, 2400);
    };

    document.querySelectorAll(".notification-btn").forEach((button) => {
        button.addEventListener("click", () => {
            showToast("You are all caught up.");
        });
    });

    document.querySelectorAll(".more-btn").forEach((button) => {
        button.addEventListener("click", () => {
            showToast("Your progress is calculated from your tracked activity.");
        });
    });

    document.querySelectorAll(".logout").forEach((link) => {
        link.addEventListener("click", () => {
            localStorage.removeItem("careerTrackUser");
        });
    });

    document.querySelectorAll(".modal").forEach((modal) => {
        modal.addEventListener("click", (event) => {
            if (event.target === modal) {
                modal.classList.remove("show");
            }
        });
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            document.querySelectorAll(".modal.show").forEach((modal) => {
                modal.classList.remove("show");
            });
            if (sidebar) {
                sidebar.classList.remove("open");
            }
            document.querySelector(".app-sidebar-overlay")?.classList.remove("active");
        }
    });

    const forgotPasswordLink = document.getElementById("forgotPasswordLink");
    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener("click", (event) => {
            event.preventDefault();
            const email = document.getElementById("loginEmail")?.value.trim();
            const status = document.getElementById("loginStatus");
            if (status) {
                status.className = "form-status success";
                status.textContent = email
                    ? `Password reset instructions would be sent to ${email}.`
                    : "Enter your email address first, then request a reset.";
            }
        });
    }

    const termsLink = document.getElementById("termsLink");
    if (termsLink) {
        termsLink.addEventListener("click", (event) => {
            event.preventDefault();
            showToast("CareerTrack terms: use the platform responsibly and keep your account details secure.");
        });
    }
})();
