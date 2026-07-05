let allTasks = [];
let searchText = "";
let debounceTimer;

const API_BASE_URL = "http://127.0.0.1:3000";

const auth = document.getElementById("auth");
const taskSection = document.getElementById("taskSection");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const loginUsernameInput = document.getElementById("loginUsername");
const loginPasswordInput = document.getElementById("loginPassword");
const taskInput = document.getElementById("textInput");
const searchInput = document.getElementById("searchInput");
const registerBtn = document.getElementById("register");
const loginBtn = document.getElementById("login");
const logoutBtn = document.getElementById("logout");
const addTaskBtn = document.getElementById("addTask");
const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");
const registerTab = document.getElementById("registerTab");
const loginTab = document.getElementById("loginTab");

async function checkSession() {
    try {
        const response = await fetch(
            `${API_BASE_URL}/api/auth/me`,
            {
                credentials: "include"
            }
        );
        if (!response.ok) {
            return;
        }
        showTaskSection();
    }
    catch(error) {
        console.error("Session verification failed:", error);
    }
}

function toggleElement(element,show) {
    element.style.display = show ? "block" : "none";
}

function showRegisterTab() {
    toggleElement(loginForm, false);
    toggleElement(registerForm, true);
    registerTab.classList.add("active-tab");
    loginTab.classList.remove("active-tab");
}

function showLoginTab() {
    toggleElement(loginForm, true);
    toggleElement(registerForm, false);
    loginTab.classList.add("active-tab");
    registerTab.classList.remove("active-tab");
}

async function register() {
    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();
    if (username === "" || password === "") {
        alert("Please enter username and password.");
        return;
    }
    try {
        const response = await fetch(
            `${API_BASE_URL}/api/auth/register`,
            {
                method: "POST",
                headers: {
                    "Content-Type":
                        "application/json"
                },
                body: JSON.stringify({
                    username,
                    password
                })
            }
        );
        const data = await response.json();
        alert(data.message);
        if (data.success) {
            usernameInput.value = "";
            passwordInput.value = "";
        }
    } catch {
        alert("Server error.");
    }
}

async function login() {
    const username = loginUsernameInput.value.trim();
    const password = loginPasswordInput.value.trim();
    if (username === "" || password === "") {
        alert("Please enter username and password.");
        return;
    }
    try {
        const response = await fetch(
            `${API_BASE_URL}/api/auth/login`,
            {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type":"application/json"
                },
                body: JSON.stringify({
                    username,
                    password
                })
            }
        );
        const data = await response.json();
        if (!data.success) {
            alert(data.message);
            return;
        }
        loginUsernameInput.value = "";
        loginPasswordInput.value = "";
        showTaskSection();
    } catch {
        alert("Server error.");
    }
}

async function logout() {
    await fetch(
        `${API_BASE_URL}/api/auth/logout`,
        {
            method: "POST",
            credentials: "include"
        }
    );
    allTasks = [];
    searchText = "";
    searchInput.value = "";
    toggleElement(auth, true);
    toggleElement(taskSection, false);
}

    async function renderTasks() {
        try {
            const response = await fetch(
                `${API_BASE_URL}/api/tasks?search=${encodeURIComponent(searchText)}`,
                {
                    credentials: "include"
                }
            );
            
            if (!response.ok) {
                toggleElement(auth, true);
                toggleElement(taskSection, false);
                return;
            }
            allTasks = await response.json();
            const filteredTasks = allTasks;
            const openTasks = filteredTasks.filter(
                    task => !task.completed
                );
            const completedTasks = filteredTasks.filter(
                    task => task.completed
                );
            renderTaskLists(openTasks,completedTasks,filteredTasks.length);
        } catch {
            alert("Unable to load tasks.");
        }
    }

function renderTaskLists(openTasks,completedTasks,totalResults) {
    const openList = document.getElementById("openTaskList");
    const completedList = document.getElementById(
            "completedTaskList"
        );
    openList.innerHTML = "";
    completedList.innerHTML = "";
    document.getElementById("openCount").textContent = `Open: ${openTasks.length}`;
    document.getElementById("completedCount").textContent = `Completed: ${completedTasks.length}`;
    document.getElementById("noOpenTasks").style.display = openTasks.length === 0 ? "block" : "none";
    document.getElementById("noCompletedTasks").style.display = completedTasks.length === 0 ? "block" : "none";
    document.getElementById("noSearchResults").style.display = searchText && totalResults === 0 ? "block" : "none";
    openTasks.forEach(task => {
        openList.appendChild(
            createTaskElement(task)
        );
    });
    completedTasks.forEach(task => {
        completedList.appendChild(
            createTaskElement(task)
        );
    });
}

function createTaskElement(task) {
    const li = document.createElement("li");
    const left = document.createElement("div");
    left.classList.add(
        "task-content"
    );
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.addEventListener("change", () => toggleTask(task.id));
    const span = document.createElement("span");
    span.textContent = task.name;
    span.title = task.name;
    if (task.completed) {
        span.classList.add(
            "completed"
        );
    }
    left.appendChild(checkbox);
    left.appendChild(span);
    const actions = document.createElement("div");
    actions.classList.add("actions");
    const editBtn = document.createElement("button");
    editBtn.innerHTML = "Edit";
    editBtn.classList.add("edit-btn");
    editBtn.addEventListener("click",
        () =>
            editTask(
                task.id,
                task.name
            )
    );
    const deleteBtn = document.createElement("button");
    deleteBtn.innerHTML = "Delete";
    deleteBtn.classList.add("delete-btn");
    deleteBtn.addEventListener("click",
        () =>
            deleteTask(task.id)
    );
    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);
    li.appendChild(left);
    li.appendChild(actions);
    return li;
}

async function addTask() {
    const input = taskInput;
    const taskName = input.value.trim();
    if (!taskName) {
        alert("Enter a task.");
        return;
    }
    try {
        const response = await fetch(
            `${API_BASE_URL}/api/tasks`,
            {
                credentials: "include",
                method: "POST",
                headers: {
                    "Content-Type":
                        "application/json"
                },
                body: JSON.stringify({
                    name: taskName
                })
            }
        );
        const task = await response.json();
        allTasks.push(task);
        input.value = "";
        const filteredTasks =
            allTasks.filter(task =>
                task.name
                    .toLowerCase()
                    .includes(
                        searchText.toLowerCase()
                    )
            );
        const openTasks = filteredTasks.filter(
            task => !task.completed
        );
        const completedTasks = filteredTasks.filter(
            task => task.completed
        );
        renderTaskLists(
            openTasks,
            completedTasks,
            filteredTasks.length
        );
    } catch {
        alert("Unable to add task.");
    }
}

async function editTask(taskId,currentName) {
    const newName =
        prompt(
            "Edit Task",
            currentName
        );
    if (!newName || newName.trim() === "") {
        return;
    }
    try {
        await fetch(
            `${API_BASE_URL}/api/tasks/${taskId}`,
            {
                credentials: "include",
                method: "PUT",
                headers: {
                    "Content-Type":
                        "application/json"
                },
                body: JSON.stringify({
                    name:
                        newName.trim()
                })
            }
        );
        renderTasks();
    } catch {
        alert(
            "Unable to edit task."
        );
    }
}

async function toggleTask(taskId) {
    try {
        await fetch(
            `${API_BASE_URL}/api/tasks/${taskId}/toggle`,
            {
                credentials: "include",
                method: "PUT"
            }
        );
        renderTasks();
    } catch {
        alert(
            "Unable to update task."
        );
    }
}

async function deleteTask(taskId) {
    if (!confirm( "Are you sure you want to delete this task?")) {
        return;
    }
    try {
        await fetch(
            `${API_BASE_URL}/api/tasks/${taskId}`,
            {
                credentials: "include",
                method: "DELETE"
            }
        );
        renderTasks();
    } catch {
        alert(
            "Unable to delete task."
        );
    }
}

function showTaskSection() {
    toggleElement(auth, false);
    toggleElement(taskSection, true);
    renderTasks();
}

window.addEventListener(
    "load",
    () => {
        registerBtn.addEventListener("click",register);
        loginBtn.addEventListener("click",login);
        logoutBtn.addEventListener("click",logout);
        addTaskBtn.addEventListener("click",addTask);
        registerTab.addEventListener("click",showRegisterTab);
        loginTab.addEventListener("click",showLoginTab);
        searchInput.addEventListener("input",e => {
                searchText = e.target.value;
                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(() => {
                            renderTasks();
                        },
                        300
                    );
            }
        );
        taskInput.addEventListener("keydown",e => {
                    if (e.key === "Enter") {
                        addTask();
                    }
                }
            );
        passwordInput.addEventListener("keydown",e => {
                    if (e.key === "Enter") {
                        register();
                    }
                }
            );
        loginPasswordInput.addEventListener("keydown",e => {
                    if (e.key === "Enter") {
                        login();
                    }
                }
            );   
        usernameInput.addEventListener("keydown",e => {
                    if (e.key === "Enter") {
                        register();
                    }
                }
            );
        loginUsernameInput.addEventListener("keydown",e => {
                    if (e.key === "Enter") {
                        login();
                    }
                }
            );  
        checkSession();       
    }
);