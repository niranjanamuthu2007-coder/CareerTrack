const storedUser = localStorage.getItem("careerTrackUser");
let currentUser = null;

try {
    currentUser = storedUser ? JSON.parse(storedUser) : null;
} catch (error) {
    console.error("Invalid user session.", error);
    localStorage.removeItem("careerTrackUser");
}

if (!currentUser) {
    window.location.href = "login.html";
    throw new Error("Authentication required.");
}

const storageKey = `careerTrackSkills_${currentUser.id}`;
const defaultSkills = [
    { id: 1, name: "Java", category: "Programming", progress: 85 },
    { id: 2, name: "Python", category: "Programming", progress: 70 },
    { id: 3, name: "C++", category: "Programming", progress: 65 },
    { id: 4, name: "SQL", category: "Database", progress: 75 },
    { id: 5, name: "HTML/CSS/JS", category: "Web Development", progress: 80 },
    { id: 6, name: "DSA", category: "Programming", progress: 72 },
    { id: 7, name: "Git & GitHub", category: "Tools", progress: 65 },
    { id: 8, name: "Spring Boot", category: "Programming", progress: 40 }
];

let skills = loadSkills();
let currentFilter = "All";
let editingSkillId = null;

const skillList = document.getElementById("skillList");
const searchInput = document.getElementById("searchInput");
const filters = document.querySelectorAll(".filter");
const modal = document.getElementById("modal");
const openModal = document.getElementById("openModal");
const closeModal = document.getElementById("closeModal");
const skillForm = document.getElementById("skillForm");
const skillName = document.getElementById("skillName");
const skillCategory = document.getElementById("skillCategory");
const skillProgress = document.getElementById("skillProgress");
const progressValue = document.getElementById("progressValue");
const skillModalTitle = document.getElementById("skillModalTitle");
const saveSkillButton = document.getElementById("saveSkillButton");

function loadSkills() {
    const savedSkills = localStorage.getItem(storageKey);

    if (!savedSkills) {
        return [...defaultSkills];
    }

    try {
        const parsedSkills = JSON.parse(savedSkills);
        return Array.isArray(parsedSkills) ? parsedSkills : [...defaultSkills];
    } catch (error) {
        console.error("Invalid skills data.", error);
        return [...defaultSkills];
    }
}

function saveSkills() {
    localStorage.setItem(storageKey, JSON.stringify(skills));
}

function getLevel(progress) {
    if (progress >= 80) return "Advanced";
    if (progress >= 50) return "Intermediate";
    return "Beginner";
}

function getSkillIcon(category) {
    const icons = {
        Programming: "💻",
        "Web Development": "🌐",
        Database: "🗄️",
        Tools: "🛠️"
    };
    return icons[category] || "⭐";
}

function escapeHtml(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function updateStats() {
    const total = skills.length;
    const advanced = skills.filter((skill) => getLevel(Number(skill.progress)) === "Advanced").length;
    const learning = skills.filter((skill) => Number(skill.progress) < 80).length;
    const average = total
        ? Math.round(skills.reduce((sum, skill) => sum + Number(skill.progress), 0) / total)
        : 0;

    document.getElementById("totalSkills").textContent = total;
    document.getElementById("advancedSkills").textContent = advanced;
    document.getElementById("learningSkills").textContent = learning;
    document.getElementById("overallProgress").textContent = `${average}%`;
    document.getElementById("overallNumber").textContent = `${average}%`;
    document.getElementById("overallFill").style.width = `${average}%`;
}

function displaySkills() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    const filteredSkills = skills.filter((skill) => {
        const matchesSearch = skill.name.toLowerCase().includes(searchTerm);
        const matchesFilter = currentFilter === "All" || getLevel(Number(skill.progress)) === currentFilter;
        return matchesSearch && matchesFilter;
    });

    skillList.innerHTML = "";

    if (!filteredSkills.length) {
        skillList.innerHTML = '<div class="empty">No skills match your search.</div>';
        return;
    }

    filteredSkills.forEach((skill) => {
        const level = getLevel(Number(skill.progress));
        const element = document.createElement("article");
        element.className = "skill";
        element.innerHTML = `
            <div class="skill-top">
                <div class="skill-info">
                    <div class="skill-icon">${getSkillIcon(skill.category)}</div>
                    <div>
                        <div class="skill-name">${escapeHtml(skill.name)}</div>
                        <div class="skill-category">${escapeHtml(skill.category)}</div>
                    </div>
                </div>
                <div class="skill-percentage">${skill.progress}%</div>
            </div>
            <div class="skill-progress">
                <div class="skill-progress-fill" style="width:${skill.progress}%"></div>
            </div>
            <div class="skill-bottom">
                <span class="level ${level}">${level}</span>
                <div class="skill-actions">
                    <button type="button" class="edit-btn" onclick="editSkill(${skill.id})">Edit</button>
                    <button type="button" class="delete-btn" onclick="deleteSkill(${skill.id})">Delete</button>
                </div>
            </div>
        `;
        skillList.appendChild(element);
    });
}

function resetModal() {
    editingSkillId = null;
    skillForm.reset();
    skillProgress.value = "50";
    progressValue.textContent = "50";
    skillModalTitle.textContent = "Add Skill";
    saveSkillButton.textContent = "Add Skill";
}

function openSkillModal() {
    resetModal();
    modal.classList.add("show");
    modal.setAttribute("aria-hidden", "false");
    skillName.focus();
}

function closeSkillModal() {
    modal.classList.remove("show");
    modal.setAttribute("aria-hidden", "true");
    resetModal();
}

function editSkill(id) {
    const skill = skills.find((item) => item.id === id);
    if (!skill) return;

    editingSkillId = id;
    skillName.value = skill.name;
    skillCategory.value = skill.category;
    skillProgress.value = skill.progress;
    progressValue.textContent = skill.progress;
    skillModalTitle.textContent = "Edit Skill";
    saveSkillButton.textContent = "Save Changes";
    modal.classList.add("show");
    modal.setAttribute("aria-hidden", "false");
    skillName.focus();
}

function deleteSkill(id) {
    const skill = skills.find((item) => item.id === id);
    if (!skill || !confirm(`Delete "${skill.name}"?`)) return;

    skills = skills.filter((item) => item.id !== id);
    saveSkills();
    updateStats();
    displaySkills();
}

openModal.addEventListener("click", openSkillModal);
closeModal.addEventListener("click", closeSkillModal);
modal.addEventListener("click", (event) => {
    if (event.target === modal) closeSkillModal();
});

skillProgress.addEventListener("input", () => {
    progressValue.textContent = skillProgress.value;
});

searchInput.addEventListener("input", displaySkills);

filters.forEach((filter) => {
    filter.addEventListener("click", () => {
        filters.forEach((item) => {
            item.classList.remove("active");
            item.setAttribute("aria-pressed", String(item === filter));
        });
        currentFilter = filter.dataset.filter;
        displaySkills();
    });
});

skillForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = skillName.value.trim();
    const progress = Number(skillProgress.value);

    if (!name) {
        alert("Please enter a skill name.");
        skillName.focus();
        return;
    }

    if (editingSkillId) {
        skills = skills.map((skill) =>
            skill.id === editingSkillId
                ? { ...skill, name, category: skillCategory.value, progress }
                : skill
        );
    } else {
        skills.push({
            id: Date.now(),
            name,
            category: skillCategory.value,
            progress
        });
    }

    saveSkills();
    updateStats();
    displaySkills();
    closeSkillModal();
});

const profileName = document.getElementById("profileName");
const profileAvatar = document.getElementById("profileAvatar");
profileName.textContent = currentUser.name;
profileAvatar.textContent = currentUser.name.charAt(0).toUpperCase();

updateStats();
displaySkills();
