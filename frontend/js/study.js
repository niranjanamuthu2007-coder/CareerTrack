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

const storageKey = `careerTrackStudy_${currentUser.id}`;
const today = new Date();
const dateOffset = (days) => {
    const date = new Date(today);
    date.setDate(date.getDate() + days);
    return date.toISOString().split("T")[0];
};

const defaultTasks = [
    { id: 1, name: "Solve 2 DSA problems", category: "DSA", priority: "High", date: dateOffset(0), completed: false },
    { id: 2, name: "Practice Java Collections", category: "Java", priority: "High", date: dateOffset(0), completed: true },
    { id: 3, name: "Practice percentage problems", category: "Aptitude", priority: "Medium", date: dateOffset(0), completed: false },
    { id: 4, name: "Revise Java OOP concepts", category: "Java", priority: "Medium", date: dateOffset(1), completed: false },
    { id: 5, name: "Practice SQL queries", category: "Placement", priority: "Low", date: dateOffset(2), completed: false }
];

let tasks = loadTasks();
let currentFilter = "All";
let editingTaskId = null;

const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const filters = document.querySelectorAll(".filter");
const modal = document.getElementById("modal");
const openModal = document.getElementById("openModal");
const closeModal = document.getElementById("closeModal");
const taskForm = document.getElementById("taskForm");
const taskName = document.getElementById("taskName");
const taskCategory = document.getElementById("taskCategory");
const taskPriority = document.getElementById("taskPriority");
const taskDate = document.getElementById("taskDate");
const taskModalTitle = document.getElementById("taskModalTitle");
const saveTaskButton = document.getElementById("saveTaskButton");

function loadTasks() {
    const savedTasks = localStorage.getItem(storageKey);

    if (!savedTasks) return [...defaultTasks];

    try {
        const parsedTasks = JSON.parse(savedTasks);
        return Array.isArray(parsedTasks) ? parsedTasks : [...defaultTasks];
    } catch (error) {
        console.error("Invalid study task data.", error);
        return [...defaultTasks];
    }
}

function saveTasks() {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
}

function escapeHtml(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function formatDate(date) {
    const parts = date.split("-");
    return parts.length === 3 ? `${parts[2]}-${parts[1]}-${parts[0]}` : date;
}

function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter((task) => task.completed).length;
    const pending = total - completed;
    const percent = total ? Math.round((completed / total) * 100) : 0;

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("pendingTasks").textContent = pending;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("completion").textContent = `${percent}%`;
    document.getElementById("progressPercent").textContent = `${percent}%`;
    document.getElementById("progressFill").style.width = `${percent}%`;
}

function displayTasks() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    const filteredTasks = tasks.filter((task) => {
        const matchesSearch =
            task.name.toLowerCase().includes(searchTerm) ||
            task.category.toLowerCase().includes(searchTerm);
        const matchesFilter =
            currentFilter === "All" ||
            (currentFilter === "Completed" && task.completed) ||
            (currentFilter === "Pending" && !task.completed);
        return matchesSearch && matchesFilter;
    });

    taskList.innerHTML = "";

    if (!filteredTasks.length) {
        taskList.innerHTML = '<div class="empty">No study tasks match your search.</div>';
        return;
    }

    filteredTasks.forEach((task) => {
        const element = document.createElement("article");
        element.className = "task";
        element.innerHTML = `
            <button
                type="button"
                class="check-btn ${task.completed ? "completed" : ""}"
                aria-label="${task.completed ? "Mark pending" : "Mark complete"}"
                onclick="toggleTask(${task.id})">
                ${task.completed ? "✓" : ""}
            </button>
            <div class="task-name ${task.completed ? "completed" : ""}">
                ${escapeHtml(task.name)}
            </div>
            <div class="task-category">📚 ${escapeHtml(task.category)}</div>
            <span class="priority ${task.priority}">${escapeHtml(task.priority)}</span>
            <div class="task-date">📅 ${formatDate(task.date)}</div>
            <div class="task-actions">
                <button type="button" class="edit-btn" onclick="editTask(${task.id})">Edit</button>
                <button type="button" class="delete-btn" onclick="deleteTask(${task.id})">Delete</button>
            </div>
        `;
        taskList.appendChild(element);
    });
}

function resetModal() {
    editingTaskId = null;
    taskForm.reset();
    taskDate.value = dateOffset(0);
    taskModalTitle.textContent = "Add Study Task";
    saveTaskButton.textContent = "Add Task";
}

function openTaskModal() {
    resetModal();
    modal.classList.add("show");
    modal.setAttribute("aria-hidden", "false");
    taskName.focus();
}

function closeTaskModal() {
    modal.classList.remove("show");
    modal.setAttribute("aria-hidden", "true");
    resetModal();
}

function toggleTask(id) {
    tasks = tasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
    );
    saveTasks();
    updateStats();
    displayTasks();
}

function editTask(id) {
    const task = tasks.find((item) => item.id === id);
    if (!task) return;

    editingTaskId = id;
    taskName.value = task.name;
    taskCategory.value = task.category;
    taskPriority.value = task.priority;
    taskDate.value = task.date;
    taskModalTitle.textContent = "Edit Study Task";
    saveTaskButton.textContent = "Save Changes";
    modal.classList.add("show");
    modal.setAttribute("aria-hidden", "false");
    taskName.focus();
}

function deleteTask(id) {
    const task = tasks.find((item) => item.id === id);
    if (!task || !confirm(`Delete "${task.name}"?`)) return;

    tasks = tasks.filter((item) => item.id !== id);
    saveTasks();
    updateStats();
    displayTasks();
}

openModal.addEventListener("click", openTaskModal);
closeModal.addEventListener("click", closeTaskModal);
modal.addEventListener("click", (event) => {
    if (event.target === modal) closeTaskModal();
});

searchInput.addEventListener("input", displayTasks);

filters.forEach((filter) => {
    filter.addEventListener("click", () => {
        filters.forEach((item) => {
            item.classList.remove("active");
            item.setAttribute("aria-pressed", String(item === filter));
        });
        currentFilter = filter.dataset.filter;
        displayTasks();
    });
});

taskForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = taskName.value.trim();
    const date = taskDate.value;

    if (!name || !date) {
        alert("Please enter a task and due date.");
        return;
    }

    const taskData = {
        name,
        category: taskCategory.value,
        priority: taskPriority.value,
        date
    };

    if (editingTaskId) {
        tasks = tasks.map((task) =>
            task.id === editingTaskId ? { ...task, ...taskData } : task
        );
    } else {
        tasks.push({ id: Date.now(), ...taskData, completed: false });
    }

    saveTasks();
    updateStats();
    displayTasks();
    closeTaskModal();
});

document.getElementById("profileName").textContent = currentUser.name;
document.getElementById("profileAvatar").textContent = currentUser.name.charAt(0).toUpperCase();

updateStats();
displayTasks();
