import type { Task } from "./types"

const STORAGE_KEY = "tasks"

export const getTasks = (): Task[] => {
  if (typeof window === "undefined") return []

  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? JSON.parse(stored) : []
  } catch (error) {
    console.error("Error loading tasks:", error)
    return []
  }
}

export const saveTasks = (tasks: Task[]): void => {
  if (typeof window === "undefined") return

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  } catch (error) {
    console.error("Error saving tasks:", error)
  }
}

export const addTask = (task: Omit<Task, "id" | "createdAt">): Task => {
  const tasks = getTasks()
  const newTask: Task = {
    ...task,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  }

  tasks.push(newTask)
  saveTasks(tasks)
  return newTask
}

export const updateTask = (id: string, updates: Partial<Task>): void => {
  const tasks = getTasks()
  const index = tasks.findIndex((t) => t.id === id)

  if (index !== -1) {
    tasks[index] = { ...tasks[index], ...updates }
    saveTasks(tasks)
  }
}

export const deleteTask = (id: string): void => {
  const tasks = getTasks()
  const filtered = tasks.filter((t) => t.id !== id)
  saveTasks(filtered)
}
