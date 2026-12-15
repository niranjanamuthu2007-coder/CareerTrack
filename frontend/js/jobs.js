// ================= API CONFIGURATION =================

const API_URL = "http://localhost:8080/api/jobs";


// ================= CURRENT USER =================

const storedUser =
    localStorage.getItem("careerTrackUser");

let currentUser = null;

if (storedUser) {

    try {

        currentUser =
            JSON.parse(storedUser);

    } catch (error) {

        console.error(
            "Invalid user session."
        );

    }
}


// ================= PROTECT JOB TRACKER =================

if (!currentUser) {

    window.location.href =
        "login.html";

}

const loggedInUserName =
    document.getElementById(
        "loggedInUserName"
    );

if (
    loggedInUserName &&
    currentUser
) {

    loggedInUserName.textContent =
        currentUser.name;

}

// ================= APPLICATION DATA =================

let applications = [];
let editingApplicationId = null;


// ================= ELEMENTS =================

const applicationList =
    document.getElementById("applicationList");

const totalApplications =
    document.getElementById("totalApplications");

const appliedCount =
    document.getElementById("appliedCount");

const interviewCount =
    document.getElementById("interviewCount");

const selectedCount =
    document.getElementById("selectedCount");

const searchInput =
    document.getElementById("searchInput");

const filters =
    document.querySelectorAll(".filter");


// Current filter
let currentFilter = "All";


// ================= LOAD APPLICATIONS =================

async function loadApplications() {

    try {

        const response =
    await fetch(
        `${API_URL}?userId=${currentUser.id}`
    );

        if (!response.ok) {
            throw new Error("Failed to load applications");
        }

        applications = await response.json();

        updateStats();
        displayApplications();

        console.log(
            "Applications loaded from PostgreSQL successfully!"
        );

    } catch (error) {

        console.error("Error loading applications:", error);

        applicationList.innerHTML = `
            <div class="empty">
                Unable to connect to backend.
                Please make sure Spring Boot is running.
            </div>
        `;
    }
}


// ================= UPDATE STATS =================

function updateStats() {

    totalApplications.textContent =
        applications.length;

    appliedCount.textContent =
        applications.filter(
            application =>
                application.status === "Applied"
        ).length;

    interviewCount.textContent =
        applications.filter(
            application =>
                application.status === "Interview"
        ).length;

    selectedCount.textContent =
        applications.filter(
            application =>
                application.status === "Selected"
        ).length;
}


// ================= DISPLAY APPLICATIONS =================

function displayApplications() {

    const searchText =
        searchInput.value
            .toLowerCase()
            .trim();

    const filtered =
        applications.filter(application => {

            const matchesSearch =
                application.company
                    .toLowerCase()
                    .includes(searchText) ||

                application.position
                    .toLowerCase()
                    .includes(searchText) ||

                (application.location || "")
                    .toLowerCase()
                    .includes(searchText);

            const matchesFilter =
                currentFilter === "All" ||
                application.status === currentFilter;

            return (
                matchesSearch &&
                matchesFilter
            );
        });


    applicationList.innerHTML = "";


    if (filtered.length === 0) {

        applicationList.innerHTML = `
            <div class="empty">
                No applications found.
            </div>
        `;

        return;
    }


    filtered.forEach(application => {

        const element =
            document.createElement("div");

        element.className =
            "application";


        element.innerHTML = `
            <div class="company-name">
                ${escapeHtml(application.company)}
            </div>

            <div class="position">
                ${escapeHtml(application.position)}
            </div>

            <div class="location">
                📍 ${escapeHtml(application.location || "Not specified")}
            </div>

            <div class="date">
                ${formatDate(application.applicationDate)}
            </div>

            <span class="status ${application.status}">
                ${escapeHtml(application.status)}
            </span>

            <div class="row-actions">
                <button
                    type="button"
                    class="edit-btn"
                    aria-label="Edit ${escapeHtml(application.company)} application"
                    onclick="editApplication(${application.id})">
                    Edit
                </button>

                <button
                    type="button"
                    class="delete-btn"
                    aria-label="Delete ${escapeHtml(application.company)} application"
                    onclick="deleteApplication(${application.id})">
                    Delete
                </button>
            </div>
        `;


        applicationList.appendChild(element);

    });
}


// ================= ESCAPE USER DATA =================

function escapeHtml(value) {

    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");

}


// ================= FORMAT DATE =================

function formatDate(date) {

    if (!date) {
        return "";
    }

    const parts =
        date.split("-");

    return `${parts[2]}-${parts[1]}-${parts[0]}`;
}


// ================= DELETE APPLICATION =================

async function deleteApplication(id) {

    const confirmDelete =
        confirm(
            "Delete this application?"
        );

    if (!confirmDelete) {
        return;
    }


    try {

        const response =
            await fetch(
                `${API_URL}/${id}`,
                {
                    method: "DELETE"
                }
            );


        if (!response.ok) {

            throw new Error(
                "Failed to delete application"
            );
        }


        // Remove from frontend array
        applications =
            applications.filter(
                application =>
                    application.id !== id
            );


        updateStats();
        displayApplications();


        console.log(
            "Application deleted successfully!"
        );

    } catch (error) {

        console.error(
            "Error deleting application:",
            error
        );

        alert(
            "Unable to delete application."
        );
    }
}


// ================= SEARCH =================

searchInput.addEventListener(
    "input",
    displayApplications
);


// ================= FILTERS =================

filters.forEach(filter => {

    filter.addEventListener(
        "click",
        () => {

            filters.forEach(item => {

                item.classList.remove(
                    "active"
                );

            });


            filter.classList.add(
                "active"
            );

            filters.forEach(item => {
                item.setAttribute(
                    "aria-pressed",
                    String(item === filter)
                );
            });


            currentFilter =
                filter.dataset.filter;


            displayApplications();

        }
    );

});


// ================= MODAL =================

const modal =
    document.getElementById("modal");

const openModal =
    document.getElementById("openModal");

const closeModal =
    document.getElementById("closeModal");

const jobModalTitle =
    document.getElementById("jobModalTitle");

const saveApplicationButton =
    document.getElementById("saveApplicationButton");


function resetApplicationModal() {

    editingApplicationId = null;
    jobForm.reset();
    jobModalTitle.textContent = "Add Job Application";
    saveApplicationButton.textContent = "Add Application";

}


openModal.addEventListener(
    "click",
    () => {

        resetApplicationModal();
        modal.classList.add("show");
        modal.setAttribute("aria-hidden", "false");
        document.getElementById("company").focus();

    }
);


closeModal.addEventListener(
    "click",
    () => {

        modal.classList.remove("show");
        modal.setAttribute("aria-hidden", "true");
        resetApplicationModal();

    }
);


modal.addEventListener(
    "click",
    event => {

        if (event.target === modal) {

            modal.classList.remove("show");
            modal.setAttribute("aria-hidden", "true");
            resetApplicationModal();

        }

    }
);


// ================= ADD APPLICATION =================

const jobForm =
    document.getElementById("jobForm");


// ================= EDIT APPLICATION =================

function editApplication(id) {

    const application =
        applications.find(
            item => item.id === id
        );

    if (!application) {
        return;
    }

    editingApplicationId = id;

    document.getElementById("company").value =
        application.company;

    document.getElementById("position").value =
        application.position;

    document.getElementById("location").value =
        application.location || "";

    document.getElementById("applicationDate").value =
        application.applicationDate;

    document.getElementById("status").value =
        application.status;

    jobModalTitle.textContent =
        "Edit Job Application";

    saveApplicationButton.textContent =
        "Save Changes";

    modal.classList.add("show");
    modal.setAttribute("aria-hidden", "false");
    document.getElementById("company").focus();

}


jobForm.addEventListener(
    "submit",
    async event => {

        event.preventDefault();

        const company =
            document
                .getElementById("company")
                .value
                .trim();


        const position =
            document
                .getElementById("position")
                .value
                .trim();


        const location =
            document
                .getElementById("location")
                .value
                .trim();


        const applicationDate =
            document
                .getElementById("applicationDate")
                .value;


        const status =
            document
                .getElementById("status")
                .value;


        if (
            !company ||
            !position ||
            !location ||
            !applicationDate
        ) {

            alert(
                "Please fill all fields."
            );

            return;
        }


        const wasEditing =
            editingApplicationId !== null;


        // Object sent to Spring Boot
        const applicationData = {
            userId: currentUser.id,
            company: company,
            position: position,
            location: location,
            applicationDate: applicationDate,
            status: status
        };


        try {

            saveApplicationButton.disabled = true;
            saveApplicationButton.textContent =
                wasEditing
                    ? "Saving..."
                    : "Adding...";

            const response =
                await fetch(
                    wasEditing
                        ? `${API_URL}/${editingApplicationId}`
                        : API_URL,
                    {
                        method:
                            wasEditing
                                ? "PUT"
                                : "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body:
                            JSON.stringify(
                                applicationData
                            )
                    }
                );


            if (!response.ok) {

                throw new Error(
                    wasEditing
                        ? "Failed to update application"
                        : "Failed to create application"
                );
            }


            // Get saved object from backend
            const savedApplication =
                await response.json();


            if (wasEditing) {

                applications =
                    applications.map(
                        application =>
                            application.id === editingApplicationId
                                ? savedApplication
                                : application
                    );

            } else {

                applications.push(
                    savedApplication
                );

            }


            updateStats();
            displayApplications();


            resetApplicationModal();

            modal.classList.remove(
                "show"
            );
            modal.setAttribute("aria-hidden", "true");


            console.log(
                wasEditing
                    ? "Application updated successfully!"
                    : "Application saved successfully!"
            );


        } catch (error) {

            console.error(
                "Error creating application:",
                error
            );

            alert(
                "Unable to save application. Please make sure the backend is running."
            );

        } finally {

            saveApplicationButton.disabled = false;
            saveApplicationButton.textContent =
                wasEditing
                    ? "Save Changes"
                    : "Add Application";

        }

    }
);


// ================= INITIAL LOAD =================

loadApplications();


console.log(
    "CareerTrack Job Tracker connected to Spring Boot API!"
);