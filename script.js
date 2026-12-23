const ADMIN_EMAIL = "YOUR_EMAIL@gmail.com";

let tasks = JSON.parse(
    localStorage.getItem("tasknova_tasks")
) || [];

let currentUser = localStorage.getItem("tasknova_user");

if (!currentUser) {
    currentUser = prompt("Enter your name:") || "Guest";
    localStorage.setItem("tasknova_user", currentUser);
}

function save() {
    localStorage.setItem(
        "tasknova_tasks",
        JSON.stringify(tasks)
    );
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[c]);
}

function openModal() {
    document.getElementById("taskModal").style.display = "flex";
}

function closeModal() {
    document.getElementById("taskModal").style.display = "none";
}

function addTask() {

    const name = document.getElementById("taskName").value.trim();
    const desc = document.getElementById("taskDesc").value.trim();
    const priority = document.getElementById("priority").value;
    const deadline = document.getElementById("deadline").value;

    if (!name) {
        alert("Please enter task name!");
        return;
    }

    tasks.push({
        id: Date.now(),
        name,
        desc,
        priority,
        deadline,
        done: false,
        user: currentUser
    });

    save();
    render();

    document.getElementById("taskName").value = "";
    document.getElementById("taskDesc").value = "";

    closeModal();
}

function deleteTask(id) {

    if (!confirm("Delete this task?")) return;

    tasks = tasks.filter(task => task.id !== id);

    save();
    render();
}

function completeTask(id) {

    const task = tasks.find(t => t.id === id);

    if (task) {
        task.done = !task.done;
    }

    save();
    render();
}

function render() {

    const list = document.getElementById("taskList");

    const myTasks = tasks.filter(
        task => task.user === currentUser
    );

    list.innerHTML = "";

    myTasks.forEach(task => {

        list.innerHTML += `
            <div class="task ${task.done ? 'completed' : ''}">

                <span class="badge ${task.priority}">
                    ${escapeHTML(task.priority.toUpperCase())}
                </span>

                <h3>${escapeHTML(task.name)}</h3>

                <p>${escapeHTML(task.desc)}</p>

                <p>📅 ${escapeHTML(task.deadline || "No deadline")}</p>

                <div class="task-actions">

                    <button onclick="completeTask(${task.id})">
                        ${task.done ? "Undo" : "Complete"}
                    </button>

                    <button onclick="deleteTask(${task.id})">
                        Delete
                    </button>

                </div>

            </div>
        `;
    });

    const total = myTasks.length;
    const done = myTasks.filter(t => t.done).length;
    const pending = total - done;

    document.getElementById("total").innerText = total;
    document.getElementById("done").innerText = done;
    document.getElementById("pending").innerText = pending;

    document.getElementById("rate").innerText =
        total ? Math.round(done / total * 100) + "%" : "0%";
}

function showAdmin() {

    if (currentUser !== ADMIN_EMAIL) {
        alert("Access Denied!");
        return;
    }

    document.getElementById("admin").style.display = "block";

    const users = [...new Set(tasks.map(t => t.user))];

    document.getElementById("usersCount").innerText = users.length;

    document.getElementById("adminTasks").innerText = tasks.length;

    document.getElementById("adminDone").innerText =
        tasks.filter(t => t.done).length;

    document.getElementById("adminPending").innerText =
        tasks.filter(t => !t.done).length;

    document.getElementById("usersTable").innerHTML =
        users.map(user => `
            <tr>
                <td>${escapeHTML(user)}</td>
                <td>Not available</td>
                <td>${tasks.filter(t => t.user === user).length}</td>
            </tr>
        `).join("");

    document.getElementById("adminTaskTable").innerHTML =
        tasks.map(t => `
            <tr>
                <td>${escapeHTML(t.user)}</td>
                <td>${escapeHTML(t.name)}</td>
                <td>${escapeHTML(t.priority)}</td>
                <td>${t.done ? "Completed" : "Pending"}</td>
            </tr>
        `).join("");

    document.getElementById("admin").scrollIntoView({
        behavior: "smooth"
    });
}

if (currentUser === Youssef) {
    document.getElementById("adminLink").style.display = "block";
}

render();