const registerBtn = document.getElementById("registerBtn");
if (registerBtn) {
  registerBtn.addEventListener("click", () => {
    const name = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim();
    const password = document.getElementById("registerPassword").value.trim();

    if (!name || !email || !password) {
      alert("Please fill all fields!");
      return;
    }

    const users = JSON.parse(localStorage.getItem("users")) || [];
    if (users.find((u) => u.email === email)) {
      alert("Email already registered!");
      return;
    }

    users.push({ name, email, password });
    localStorage.setItem("users", JSON.stringify(users));
    alert("✅ Registration successful! Please login.");
    window.location.href = "login.html";
  });
}

const loginBtn = document.getElementById("loginBtn");
if (loginBtn) {
  loginBtn.addEventListener("click", () => {
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value.trim();

    const users = JSON.parse(localStorage.getItem("users")) || [];
    const user = users.find((u) => u.email === email && u.password === password);

    if (!user) {
      alert("Invalid credentials!");
      return;
    }

    localStorage.setItem("loggedInUser", JSON.stringify(user));
    window.location.href = "index.html";
  });
}

function logout() {
  localStorage.removeItem("loggedInUser");
  window.location.href = "login.html";
}

const currentUser = JSON.parse(localStorage.getItem("loggedInUser"));
if (!currentUser && window.location.pathname.includes("index.html")) {
  window.location.href = "login.html";
}

const themeToggle = document.getElementById("themeToggle");
const body = document.body;

if (localStorage.getItem("theme") === "dark") {
  body.classList.add("dark");
  if (themeToggle) themeToggle.textContent = "Light Mode";
}

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    body.classList.toggle("dark");
    if (body.classList.contains("dark")) {
      themeToggle.textContent = "Light Mode";
      localStorage.setItem("theme", "dark");
    } else {
      themeToggle.textContent = "Dark Mode";
      localStorage.setItem("theme", "light");
    }
  });
}

const addTaskBtn = document.getElementById("addTaskBtn");
const taskTitle = document.getElementById("taskTitle");
const taskDesc = document.getElementById("taskDesc");
const taskList = document.getElementById("taskList");
const taskDueDate = document.getElementById("taskDueDate");
const taskPriority = document.getElementById("taskPriority");

// Phase 7 new elements 👇
const searchInput = document.getElementById("searchInput");
const filterPriority = document.getElementById("filterPriority");

let tasks = JSON.parse(localStorage.getItem(`tasks_${currentUser?.email}`)) || [];

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2000);
}

function renderTasks() {
  if (!taskList) return;
  taskList.innerHTML = "";

  if (tasks.length === 0) {
    taskList.innerHTML = `<p style="text-align:center;opacity:0.6;">No tasks added yet.</p>`;
    return;
  }

  const today = new Date().toISOString().split("T")[0];
  const searchQuery = searchInput ? searchInput.value.toLowerCase() : "";
  const filterValue = filterPriority ? filterPriority.value : "All";

  // Apply search & filter
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchQuery) ||
      task.description.toLowerCase().includes(searchQuery);

    const matchesFilter =
      filterValue === "All" ||
      task.priority === filterValue ||
      (filterValue === "Completed" && task.completed);

    return matchesSearch && matchesFilter;
  });

  if (filteredTasks.length === 0) {
    taskList.innerHTML = `<p style="text-align:center;opacity:0.6;">No matching tasks found.</p>`;
    return;
  }

  filteredTasks.forEach((task, index) => {
    const taskDiv = document.createElement("div");
    taskDiv.classList.add("task");
    if (task.completed) taskDiv.classList.add("completed");

    // Highlight overdue
    if (task.dueDate && task.dueDate < today && !task.completed) {
      taskDiv.style.borderLeft = "5px solid #ef4444";
    }

    const badgeClass =
      task.priority === "High"
        ? "priority-high"
        : task.priority === "Medium"
        ? "priority-medium"
        : "priority-low";

    taskDiv.innerHTML = `
      <div class="details">
        <h3>${task.title}</h3>
        <p>${task.description}</p>
        <p style="font-size:0.85rem;opacity:0.8;margin-top:4px;">
          📅 ${task.dueDate || "No due date"}  
          <span class="priority-badge ${badgeClass}">${task.priority}</span>
        </p>
      </div>
      <div class="actions">
        <button class="complete-btn" onclick="toggleComplete(${index})">✔</button>
        <button class="edit-btn" onclick="editTask(${index})">✏️</button>
        <button class="delete-btn" onclick="deleteTask(${index})">🗑</button>
      </div>
    `;
    taskList.appendChild(taskDiv);
  });
}

if (addTaskBtn) {
  addTaskBtn.addEventListener("click", () => {
    const title = taskTitle.value.trim();
    const desc = taskDesc.value.trim();
    const dueDate = taskDueDate.value;
    const priority = taskPriority.value;

    if (!title) {
      alert("Please enter a task title!");
      return;
    }

    const newTask = {
      title,
      description: desc,
      dueDate,
      priority,
      completed: false,
    };

    tasks.push(newTask);

    // Sort by priority
    tasks.sort((a, b) => {
      const priorityOrder = { High: 1, Medium: 2, Low: 3 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });

    localStorage.setItem(`tasks_${currentUser.email}`, JSON.stringify(tasks));

    taskTitle.value = "";
    taskDesc.value = "";
    taskDueDate.value = "";
    taskPriority.value = "Medium";

    renderTasks();
    showToast("✅ Task added successfully!");
  });
}

function toggleComplete(index) {
  tasks[index].completed = !tasks[index].completed;
  localStorage.setItem(`tasks_${currentUser.email}`, JSON.stringify(tasks));
  renderTasks();
  showToast(tasks[index].completed ? "✅ Task completed!" : "↩️ Task marked incomplete!");
}

function editTask(index) {
  const task = tasks[index];
  const newTitle = prompt("Edit task title:", task.title);
  const newDesc = prompt("Edit task description:", task.description);
  const newDue = prompt("Edit due date (YYYY-MM-DD):", task.dueDate);
  const newPriority = prompt("Edit priority (High / Medium / Low):", task.priority);

  if (newTitle !== null) tasks[index].title = newTitle.trim() || task.title;
  if (newDesc !== null) tasks[index].description = newDesc.trim() || task.description;
  if (newDue !== null) tasks[index].dueDate = newDue.trim() || task.dueDate;
  if (newPriority !== null) tasks[index].priority = newPriority.trim() || task.priority;

  localStorage.setItem(`tasks_${currentUser.email}`, JSON.stringify(tasks));
  renderTasks();
  showToast("✏️ Task updated successfully!");
}

function deleteTask(index) {
  const taskTitleText = document.querySelectorAll(".task .details h3")[index].textContent;
  const actualIndex = tasks.findIndex((t) => t.title === taskTitleText);

  if (actualIndex === -1) return; 
  const taskElements = document.querySelectorAll(".task");
  const element = taskElements[index];
  element.style.transition = "opacity 0.3s";
  element.style.opacity = "0";

  setTimeout(() => {
    const deletedTask = tasks.splice(actualIndex, 1)[0];

    const trashKey = `trash_${currentUser.email}`;
    const trash = JSON.parse(localStorage.getItem(trashKey)) || [];
    trash.push(deletedTask);

    localStorage.setItem(trashKey, JSON.stringify(trash));
    localStorage.setItem(`tasks_${currentUser.email}`, JSON.stringify(tasks));

    renderTasks();
    showToast("🗑 Task moved to Trash!");
  }, 300);
}


if (searchInput) searchInput.addEventListener("input", renderTasks);
if (filterPriority) filterPriority.addEventListener("change", renderTasks);

window.toggleComplete = toggleComplete;
window.editTask = editTask;
window.deleteTask = deleteTask;

renderTasks();
