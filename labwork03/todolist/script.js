const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const tasksCounter = document.getElementById("tasksCounter");
const clearDoneBtn = document.getElementById("clearDoneBtn");
const filterButtons = document.querySelectorAll(".filter-btn");

let tasks = [];
let currentFilter = "all";

document.addEventListener("DOMContentLoaded", () => {
  loadTasks();
  renderTasks();
});

function addTask() {
  const text = taskInput.value.trim();

  if (text === "") {
    alert("Будь ласка, введіть текст завдання.");
    taskInput.focus();
    return;
  }

  const newTask = {
    id: Date.now(),
    text: text,
    completed: false
  };

  tasks.push(newTask);
  saveTasks();
  renderTasks();

  taskInput.value = "";
  taskInput.focus();
}

function saveTasks() {
  localStorage.setItem("myTasks", JSON.stringify(tasks));
}

function loadTasks() {
  const savedTasks = localStorage.getItem("myTasks");

  if (savedTasks) {
    tasks = JSON.parse(savedTasks);
  }
}

function deleteTask(taskId) {
  tasks = tasks.filter(task => task.id !== taskId);
  saveTasks();
  renderTasks();
}

function toggleTask(taskId) {
  tasks = tasks.map(task => {
    if (task.id === taskId) {
      return {
        ...task,
        completed: !task.completed
      };
    }

    return task;
  });

  saveTasks();
  renderTasks();
}
function updateTaskText(taskId, newText) {
  const cleanedText = newText.trim();

  tasks = tasks.map(task => {
    if (task.id === taskId) {
      return {
        ...task,
        text: cleanedText === "" ? "Нове завдання" : cleanedText
      };
    }

    return task;
  });

  saveTasks();
  renderTasks();
}

function clearDoneTasks() {
  tasks = tasks.filter(task => !task.completed);
  saveTasks();
  renderTasks();
}

function getFilteredTasks() {
  if (currentFilter === "active") {
    return tasks.filter(task => !task.completed);
  }

  if (currentFilter === "done") {
    return tasks.filter(task => task.completed);
  }

  return tasks;
}

function updateCounter() {
  const total = tasks.length;
  const done = tasks.filter(task => task.completed).length;
  tasksCounter.textContent = `Усього: ${total} | Виконано: ${done}`;
}

function renderTasks() {
  taskList.innerHTML = "";

  const filteredTasks = getFilteredTasks();

  if (filteredTasks.length === 0) {
    taskList.innerHTML = `<div class="empty-message">Список завдань порожній</div>`;
    updateCounter();
    return;
  }

  filteredTasks.forEach(task => {
    const taskItem = document.createElement("div");
    taskItem.className = task.completed ? "task-item done" : "task-item";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = task.completed;
    checkbox.addEventListener("change", () => {
      toggleTask(task.id);
    });

    const taskText = document.createElement("div");
    taskText.className = "task-text";
    taskText.textContent = task.text;
    taskText.setAttribute("contenteditable", "true");
    taskText.setAttribute("spellcheck", "false");

    taskText.addEventListener("blur", () => {
      updateTaskText(task.id, taskText.textContent);
    });

    taskText.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        taskText.blur();
      }
    });

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editBtn = document.createElement("button");
    editBtn.className = "action-btn edit-btn";
    editBtn.textContent = "✏";
    editBtn.title = "Редагувати";
    editBtn.addEventListener("click", () => {
      taskText.focus();
    });

    const doneBtn = document.createElement("button");
    doneBtn.className = "action-btn done-btn";
    doneBtn.textContent = "✔";
    doneBtn.title = "Позначити виконання";
    doneBtn.addEventListener("click", () => {
      toggleTask(task.id);
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "action-btn delete-btn";
    deleteBtn.textContent = "✖";
    deleteBtn.title = "Видалити";
    deleteBtn.addEventListener("click", () => {
      deleteTask(task.id);
    });

    actions.append(editBtn, doneBtn, deleteBtn);
    taskItem.append(checkbox, taskText, actions);
    taskList.appendChild(taskItem);
  });

  updateCounter();
}

addTaskBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    addTask();
  }
});

clearDoneBtn.addEventListener("click", clearDoneTasks);

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    filterButtons.forEach(btn => btn.classList.remove("active"));
    button.classList.add("active");
    currentFilter = button.dataset.filter;
    renderTasks();
  });
});