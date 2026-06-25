const form = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskCategory = document.getElementById("taskCategory");
const taskContainer = document.getElementById("taskContainer");

const totalCount = document.getElementById("totalCount");
const completedCount = document.getElementById("completedCount");
const pendingCount = document.getElementById("pendingCount");

const searchTask = document.getElementById("searchTask");
const filterCategory = document.getElementById("filterCategory");

const themeToggle = document.getElementById("themeToggle");

let taskId = 0;

function saveTasksToLocalStorage() {
  const tasks = [];
  document.querySelectorAll(".task").forEach((taskEl) => {
    tasks.push({
      id: taskEl.getAttribute("data-id"),
      title: taskEl.getAttribute("data-title"),
      category: taskEl.getAttribute("data-category"),
      status: taskEl.getAttribute("data-status"),
    });
  });
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function renderTaskElement(id, title, category, status) {
  const task = document.createElement("div");
  task.classList.add("task");
  if (status === "completed") {
    task.classList.add("completed");
  }

  task.setAttribute("data-id", id);
  task.setAttribute("data-title", title);
  task.setAttribute("data-status", status);
  task.setAttribute("data-category", category);

  task.innerHTML = `
    <span>${title} [${category}]</span>
    <div class="task-buttons">
      <button class="completeBtn">Complete</button>
      <button class="editBtn">Edit</button>
      <button class="deleteBtn">Delete</button>
    </div>
  `;

  taskContainer.appendChild(task);
}

function loadTasksFromLocalStorage() {
  const savedTasks = localStorage.getItem("tasks");
  if (!savedTasks) return;

  const tasks = JSON.parse(savedTasks);
  let maxId = 0;

  tasks.forEach((task) => {
    renderTaskElement(task.id, task.title, task.category, task.status);
    const numericId = parseInt(task.id, 10);
    if (numericId >= maxId) maxId = numericId + 1;
  });

  taskId = maxId;
  updateCounters();
}

function loadTheme() {
  const savedTheme = localStorage.getItem("theme") || "light";
  document.documentElement.setAttribute("data-theme", savedTheme);

  if (savedTheme === "dark") {
    document.body.classList.add("dark");
    themeToggle.innerHTML = "☀️ Light Mode";
  } else {
    document.body.classList.remove("dark");
    themeToggle.innerHTML = "🌙 Dark Mode";
  }
}

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");

  const isDark = document.body.classList.contains("dark");
  const theme = isDark ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("theme", theme);

  if (isDark) {
    themeToggle.innerHTML = "☀️ Light Mode";
  } else {
    themeToggle.innerHTML = "🌙 Dark Mode";
  }
});

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const title = taskTitle.value.trim();
  const category = taskCategory.value;

  if (!title) return;

  renderTaskElement(taskId++, title, category, "pending");

  updateCounters();
  saveTasksToLocalStorage();
  form.reset();
});

taskContainer.addEventListener("click", (e) => {
  const task = e.target.closest(".task");
  if (!task) return;

  if (e.target.classList.contains("completeBtn")) {
    task.classList.toggle("completed");

    const status = task.classList.contains("completed")
      ? "completed"
      : "pending";

    task.setAttribute("data-status", status);
  }

  if (e.target.classList.contains("deleteBtn")) {
    task.remove();
  }

  if (e.target.classList.contains("editBtn")) {
    const category = task.getAttribute("data-category");
    const currentTitle = task.getAttribute("data-title");

    const newTitle = prompt("Edit task:", currentTitle);
    if (newTitle && newTitle.trim() !== "") {
      const sanitizedTitle = newTitle.trim();
      task.setAttribute("data-title", sanitizedTitle);
      task.querySelector("span").textContent =
        `${sanitizedTitle} [${category}]`;
    }
  }

  updateCounters();
  saveTasksToLocalStorage();
});

function updateCounters() {
  const tasks = document.querySelectorAll(".task");

  let total = tasks.length;
  let completed = document.querySelectorAll(".task.completed").length;
  let pending = total - completed;

  totalCount.textContent = total;
  completedCount.textContent = completed;
  pendingCount.textContent = pending;
}

searchTask.addEventListener("input", () => {
  filterTasks();
});

filterCategory.addEventListener("change", () => {
  filterTasks();
});

function filterTasks() {
  const searchValue = searchTask.value.toLowerCase();
  const categoryValue = filterCategory.value;

  document.querySelectorAll(".task").forEach((task) => {
    const text = task.querySelector("span").textContent.toLowerCase();
    const category = task.getAttribute("data-category");

    const matchSearch = text.includes(searchValue);
    const matchCategory = categoryValue === "All" || category === categoryValue;

    task.style.display = matchSearch && matchCategory ? "flex" : "none";
  });
}

document.getElementById("clearAll").addEventListener("click", () => {
  const tasks = taskContainer.querySelectorAll(".task");

  tasks.forEach((task) => {
    if (task.style.display !== "none") {
      task.remove();
    }
  });

  updateCounters();
  saveTasksToLocalStorage();
});

loadTheme();
loadTasksFromLocalStorage();
filterTasks();
