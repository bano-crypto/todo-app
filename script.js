let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";
let currentSort = "default";

// Convert old tasks into new format
tasks = tasks.map(function(task) {
  if (typeof task === "string") {
    return {
      text: task,
      completed: false,
      dueDate: "",
      priority: "medium"
    };
  }

  return {
    text: task.text,
    completed: task.completed,
    dueDate: task.dueDate || "",
    priority: task.priority || "medium"
  };
});

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function updateStats() {
  let total = tasks.length;

  let completed = tasks.filter(function(task) {
    return task.completed === true;
  }).length;

  let pending = total - completed;

  document.querySelector("#taskStats").innerHTML =
    "Total: " + total + " | Pending: " + pending + " | Completed: " + completed;
}

function isTaskOverdue(task) {
  let today = new Date().toISOString().split("T")[0];

  return task.dueDate !== "" && task.dueDate < today && task.completed === false;
}

function setSort() {
  currentSort = document.querySelector("#sortInput").value;

  showTasks();
}

function showTasks() {
  updateStats();

  let taskList = document.querySelector("#taskList");
  taskList.innerHTML = "";

  let searchText = document.querySelector("#searchInput").value.toLowerCase();

  let visibleTasks = tasks.map(function(task, index) {
    return {
      ...task,
      originalIndex: index
    };
  });

  visibleTasks = visibleTasks.filter(function(task) {
    if (currentFilter === "pending" && task.completed === true) {
      return false;
    }

    if (currentFilter === "completed" && task.completed === false) {
      return false;
    }

    if (!task.text.toLowerCase().includes(searchText)) {
      return false;
    }

    return true;
  });

  if (currentSort === "priority") {
    let priorityOrder = {
      high: 1,
      medium: 2,
      low: 3
    };

    visibleTasks.sort(function(a, b) {
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  }

  if (currentSort === "dueDate") {
    visibleTasks.sort(function(a, b) {
      if (a.dueDate === "") return 1;
      if (b.dueDate === "") return -1;

      return new Date(a.dueDate) - new Date(b.dueDate);
    });
  }

  visibleTasks.forEach(function(task) {
    let li = document.createElement("li");

    let overdue = isTaskOverdue(task);

    if (task.completed === true) {
      li.classList.add("completed");
    }

    if (overdue === true) {
      li.classList.add("overdue");
    }

    li.innerHTML = `
      <div class="task-content">
        <span>${task.text}</span>

        <div class="task-details">
          <small>${task.dueDate ? "Due: " + task.dueDate : "No due date"}</small>
          <small class="priority ${task.priority}">${task.priority}</small>
          ${overdue ? '<small class="overdue-badge">Overdue</small>' : ''}
        </div>
      </div>

      <div class="task-actions">
        <button onclick="toggleTask(${task.originalIndex})">
          ${task.completed ? "Undo" : "Done"}
        </button>
        <button onclick="editTask(${task.originalIndex})">Edit</button>
        <button onclick="deleteTask(${task.originalIndex})">Delete</button>
      </div>
    `;

    taskList.appendChild(li);
  });
}

function addTask() {
  let taskInput = document.querySelector("#taskInput");
  let dueDateInput = document.querySelector("#dueDateInput");
  let priorityInput = document.querySelector("#priorityInput");

  let taskText = taskInput.value.trim();
  let dueDate = dueDateInput.value;
  let priority = priorityInput.value;

  if (taskText === "") {
    alert("Please enter a task");
    return;
  }

  let newTask = {
    text: taskText,
    completed: false,
    dueDate: dueDate,
    priority: priority
  };

  tasks.push(newTask);

  saveTasks();

  taskInput.value = "";
  dueDateInput.value = "";
  priorityInput.value = "medium";

  showTasks();
}

function toggleTask(index) {
  tasks[index].completed = !tasks[index].completed;

  saveTasks();

  showTasks();
}

function editTask(index) {
  let newText = prompt("Edit your task:", tasks[index].text);

  if (newText === null) {
    return;
  }

  if (newText.trim() === "") {
    alert("Task cannot be empty");
    return;
  }

  tasks[index].text = newText.trim();

  saveTasks();

  showTasks();
}

function deleteTask(index) {
  tasks.splice(index, 1);

  saveTasks();

  showTasks();
}

function setFilter(filter) {
  currentFilter = filter;

  showTasks();
}

function clearCompleted() {
  tasks = tasks.filter(function(task) {
    return task.completed === false;
  });

  saveTasks();

  showTasks();
}

document.querySelector("#taskInput").addEventListener("keydown", function(event) {
  if (event.key === "Enter") {
    addTask();
  }
});

document.querySelector("#searchInput").addEventListener("input", function() {
  showTasks();
});

showTasks();