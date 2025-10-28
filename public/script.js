// Task Manager Application - Pure JavaScript

class TaskManager {
  constructor() {
    this.tasks = this.loadTasks()
    this.currentEditId = null
    this.draggedElement = null

    this.init()
  }

  init() {
    // Hide loader after page loads
    window.addEventListener("load", () => {
      setTimeout(() => {
        document.getElementById("loader").classList.add("hidden")
      }, 500)
    })

    // Event Listeners
    document.getElementById("addTaskBtn").addEventListener("click", () => this.openModal())
    document.getElementById("closeModal").addEventListener("click", () => this.closeModal())
    document.getElementById("cancelBtn").addEventListener("click", () => this.closeModal())
    document.getElementById("taskForm").addEventListener("submit", (e) => this.handleSubmit(e))
    document.getElementById("themeToggle").addEventListener("click", () => this.toggleTheme())
    document.getElementById("searchInput").addEventListener("input", (e) => this.handleSearch(e.target.value))
    document.getElementById("filterPriority").addEventListener("change", (e) => this.handleFilter(e.target.value))

    // Close modal on outside click
    document.getElementById("taskModal").addEventListener("click", (e) => {
      if (e.target.id === "taskModal") {
        this.closeModal()
      }
    })

    // Setup drag and drop
    this.setupDragAndDrop()

    if (this.tasks.length === 0) {
      this.addSampleTasks()
    }

    // Render initial tasks
    this.renderTasks()
  }

  addSampleTasks() {
    const sampleTasks = [
      {
        id: "1",
        title: "تصميم واجهة المستخدم",
        description: "إنشاء تصميم احترافي للتطبيق",
        priority: "high",
        deadline: "2025-02-01",
        status: "todo",
        createdAt: new Date().toISOString(),
      },
      {
        id: "2",
        title: "كتابة الكود",
        description: "تطوير الوظائف الأساسية",
        priority: "medium",
        deadline: "2025-02-15",
        status: "inprogress",
        createdAt: new Date().toISOString(),
      },
      {
        id: "3",
        title: "اختبار التطبيق",
        description: "التأكد من عمل جميع المميزات",
        priority: "low",
        deadline: "",
        status: "done",
        createdAt: new Date().toISOString(),
      },
    ]
    this.tasks = sampleTasks
    this.saveTasks()
  }

  // LocalStorage Methods
  loadTasks() {
    const tasks = localStorage.getItem("tasks")
    return tasks ? JSON.parse(tasks) : []
  }

  saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(this.tasks))
  }

  // Modal Methods
  openModal(task = null) {
    const modal = document.getElementById("taskModal")
    const modalTitle = document.getElementById("modalTitle")
    const form = document.getElementById("taskForm")

    if (task) {
      // Edit mode
      this.currentEditId = task.id
      modalTitle.textContent = "تعديل المهمة"
      document.getElementById("taskTitle").value = task.title
      document.getElementById("taskDescription").value = task.description || ""
      document.getElementById("taskPriority").value = task.priority
      document.getElementById("taskDeadline").value = task.deadline || ""
      document.getElementById("taskStatus").value = task.status
    } else {
      // Add mode
      this.currentEditId = null
      modalTitle.textContent = "إضافة مهمة جديدة"
      form.reset()
    }

    modal.classList.add("active")
  }

  closeModal() {
    const modal = document.getElementById("taskModal")
    modal.classList.remove("active")
    this.currentEditId = null
  }

  // Task CRUD Operations
  handleSubmit(e) {
    e.preventDefault()

    const taskData = {
      title: document.getElementById("taskTitle").value.trim(),
      description: document.getElementById("taskDescription").value.trim(),
      priority: document.getElementById("taskPriority").value,
      deadline: document.getElementById("taskDeadline").value,
      status: document.getElementById("taskStatus").value,
    }

    if (this.currentEditId) {
      // Update existing task
      this.updateTask(this.currentEditId, taskData)
    } else {
      // Create new task
      this.createTask(taskData)
    }

    this.closeModal()
  }

  createTask(taskData) {
    const newTask = {
      id: Date.now().toString(),
      ...taskData,
      createdAt: new Date().toISOString(),
    }

    this.tasks.push(newTask)
    this.saveTasks()
    this.renderTasks()
  }

  updateTask(id, taskData) {
    const taskIndex = this.tasks.findIndex((t) => t.id === id)
    if (taskIndex !== -1) {
      this.tasks[taskIndex] = {
        ...this.tasks[taskIndex],
        ...taskData,
      }
      this.saveTasks()
      this.renderTasks()
    }
  }

  deleteTask(id) {
    if (confirm("هل أنت متأكد من حذف هذه المهمة؟")) {
      this.tasks = this.tasks.filter((t) => t.id !== id)
      this.saveTasks()
      this.renderTasks()
    }
  }

  // Render Methods
  renderTasks(filteredTasks = null) {
    const tasksToRender = filteredTasks || this.tasks

    // Clear all columns
    document.getElementById("todoTasks").innerHTML = ""
    document.getElementById("inprogressTasks").innerHTML = ""
    document.getElementById("doneTasks").innerHTML = ""

    // Group tasks by status
    const todoTasks = tasksToRender.filter((t) => t.status === "todo")
    const inprogressTasks = tasksToRender.filter((t) => t.status === "inprogress")
    const doneTasks = tasksToRender.filter((t) => t.status === "done")

    // Render each group
    todoTasks.forEach((task) => this.renderTaskCard(task, "todoTasks"))
    inprogressTasks.forEach((task) => this.renderTaskCard(task, "inprogressTasks"))
    doneTasks.forEach((task) => this.renderTaskCard(task, "doneTasks"))

    // Update counts
    document.getElementById("todoCount").textContent = todoTasks.length
    document.getElementById("inprogressCount").textContent = inprogressTasks.length
    document.getElementById("doneCount").textContent = doneTasks.length

    // Show empty state if no tasks
    this.showEmptyState("todoTasks", todoTasks.length)
    this.showEmptyState("inprogressTasks", inprogressTasks.length)
    this.showEmptyState("doneTasks", doneTasks.length)
  }

  renderTaskCard(task, containerId) {
    const container = document.getElementById(containerId)

    const card = document.createElement("div")
    card.className = `task-card priority-${task.priority}`
    card.draggable = true
    card.dataset.taskId = task.id

    const priorityText = {
      high: "عالية",
      medium: "متوسطة",
      low: "منخفضة",
    }

    const deadlineHTML = task.deadline
      ? `<div class="task-deadline">
                 <span>📅</span>
                 ${this.formatDate(task.deadline)}
               </div>`
      : ""

    card.innerHTML = `
            <div class="task-header">
                <h3 class="task-title">${this.escapeHtml(task.title)}</h3>
                <div class="task-actions">
                    <button class="task-btn edit-btn" onclick="taskManager.openModal(taskManager.tasks.find(t => t.id === '${task.id}'))">
                        ✏️
                    </button>
                    <button class="task-btn delete-btn" onclick="taskManager.deleteTask('${task.id}')">
                        🗑️
                    </button>
                </div>
            </div>
            ${task.description ? `<p class="task-description">${this.escapeHtml(task.description)}</p>` : ""}
            <div class="task-meta">
                <div class="task-priority ${task.priority}">
                    <span>🚩</span>
                    ${priorityText[task.priority]}
                </div>
                ${deadlineHTML}
            </div>
        `

    // Add drag event listeners
    card.addEventListener("dragstart", (e) => this.handleDragStart(e))
    card.addEventListener("dragend", (e) => this.handleDragEnd(e))

    container.appendChild(card)
  }

  showEmptyState(containerId, count) {
    if (count === 0) {
      const container = document.getElementById(containerId)
      const emptyState = document.createElement("div")
      emptyState.className = "empty-state"
      emptyState.innerHTML = `
                <div class="icon">📭</div>
                <p>لا توجد مهام</p>
            `
      container.appendChild(emptyState)
    }
  }

  // Drag and Drop
  setupDragAndDrop() {
    const containers = document.querySelectorAll(".tasks-container")

    containers.forEach((container) => {
      container.addEventListener("dragover", (e) => this.handleDragOver(e))
      container.addEventListener("drop", (e) => this.handleDrop(e))
      container.addEventListener("dragleave", (e) => this.handleDragLeave(e))
    })
  }

  handleDragStart(e) {
    this.draggedElement = e.target
    e.target.classList.add("dragging")
    e.dataTransfer.effectAllowed = "move"
  }

  handleDragEnd(e) {
    e.target.classList.remove("dragging")
  }

  handleDragOver(e) {
    e.preventDefault()
    e.dataTransfer.dropEffect = "move"
    e.currentTarget.classList.add("drag-over")
  }

  handleDragLeave(e) {
    e.currentTarget.classList.remove("drag-over")
  }

  handleDrop(e) {
    e.preventDefault()
    e.currentTarget.classList.remove("drag-over")

    if (this.draggedElement) {
      const taskId = this.draggedElement.dataset.taskId
      const newStatus = e.currentTarget.dataset.status

      // Update task status
      const taskIndex = this.tasks.findIndex((t) => t.id === taskId)
      if (taskIndex !== -1) {
        this.tasks[taskIndex].status = newStatus
        this.saveTasks()
        this.renderTasks()
      }
    }
  }

  // Search and Filter
  handleSearch(query) {
    console.log("[v0] Search query:", query)
    const filterPriority = document.getElementById("filterPriority").value
    this.applyFilters(query, filterPriority)
  }

  handleFilter(priority) {
    console.log("[v0] Filter priority:", priority)
    const searchQuery = document.getElementById("searchInput").value
    this.applyFilters(searchQuery, priority)
  }

  applyFilters(searchQuery, priority) {
    let filtered = this.tasks
    console.log("[v0] Total tasks before filter:", filtered.length)

    // Apply search
    if (searchQuery) {
      const query = searchQuery.toLowerCase().trim()
      filtered = filtered.filter(
        (task) =>
          task.title.toLowerCase().includes(query) ||
          (task.description && task.description.toLowerCase().includes(query)),
      )
      console.log("[v0] Tasks after search:", filtered.length)
    }

    // Apply priority filter
    if (priority !== "all") {
      filtered = filtered.filter((task) => task.priority === priority)
      console.log("[v0] Tasks after priority filter:", filtered.length)
    }

    this.renderTasks(filtered)
  }

  // Theme Toggle
  toggleTheme() {
    console.log("[v0] Toggle theme clicked")
    const body = document.body
    const themeIcon = document.querySelector("#themeToggle .icon")

    console.log("[v0] Current theme class:", body.classList.contains("dark-theme") ? "dark" : "light")

    if (body.classList.contains("dark-theme")) {
      // Currently dark, switch to light
      body.classList.remove("dark-theme")
      themeIcon.textContent = "🌙"
      localStorage.setItem("theme", "light")
      console.log("[v0] Switched to light theme")
    } else {
      // Currently light, switch to dark
      body.classList.add("dark-theme")
      themeIcon.textContent = "☀️"
      localStorage.setItem("theme", "dark")
      console.log("[v0] Switched to dark theme")
    }
  }

  // Utility Methods
  formatDate(dateString) {
    const date = new Date(dateString)
    return date.toLocaleDateString("ar-EG", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  escapeHtml(text) {
    const div = document.createElement("div")
    div.textContent = text
    return div.innerHTML
  }
}

// Initialize the app
const taskManager = new TaskManager()

const savedTheme = localStorage.getItem("theme")
console.log("[v0] Saved theme:", savedTheme)

if (savedTheme === "light") {
  document.body.classList.remove("dark-theme")
  document.querySelector("#themeToggle .icon").textContent = "🌙"
  console.log("[v0] Applied light theme")
} else {
  // Ensure dark theme is set with correct icon
  document.body.classList.add("dark-theme")
  document.querySelector("#themeToggle .icon").textContent = "☀️"
  console.log("[v0] Applied dark theme")
}
