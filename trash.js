const currentUser = JSON.parse(localStorage.getItem("loggedInUser"));
    if (!currentUser) window.location.href = "login.html";

    const trashKey = `trash_${currentUser.email}`;
    let trash = JSON.parse(localStorage.getItem(trashKey)) || [];

    const trashList = document.getElementById("trashList");

    const themeToggle = document.getElementById("themeToggle");
    const body = document.body;

    if (localStorage.getItem("theme") === "dark") {
      body.classList.add("dark");
      themeToggle.textContent = "Light Mode";
    }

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

    function logout() {
      localStorage.removeItem("loggedInUser");
      window.location.href = "login.html";
    }

    function renderTrash() {
      trashList.innerHTML = "";
      if (trash.length === 0) {
        trashList.innerHTML = `<p style="text-align:center;opacity:0.6;">Trash is empty.</p>`;
        return;
      }

      trash.forEach((task, index) => {
        const div = document.createElement("div");
        div.classList.add("task");
        div.innerHTML = `
          <div class="details">
            <h3>${task.title}</h3>
            <p>${task.description}</p>
          </div>
          <div>
            <button class="restore-btn" onclick="restoreTask(${index})">♻ Restore</button>
            <button class="delete-btn" onclick="deleteForever(${index})">🗑 Delete</button>
          </div>
        `;
        trashList.appendChild(div);
      });
    }
    function restoreTask(index) {
      const restored = trash.splice(index, 1)[0];
      const userTasksKey = `tasks_${currentUser.email}`;
      const tasks = JSON.parse(localStorage.getItem(userTasksKey)) || [];
      tasks.push(restored);

      localStorage.setItem(userTasksKey, JSON.stringify(tasks));
      localStorage.setItem(trashKey, JSON.stringify(trash));
      renderTrash();
      alert("♻ Task restored!");
    }

    function deleteForever(index) {
      trash.splice(index, 1);
      localStorage.setItem(trashKey, JSON.stringify(trash));
      renderTrash();
      alert("❌ Task permanently deleted!");
    }
    renderTrash();
