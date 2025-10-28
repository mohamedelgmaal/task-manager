"use client"

import type React from "react"

import { useState, useEffect } from "react"
import type { Task, Status } from "@/lib/types"
import { getTasks, addTask, updateTask, deleteTask } from "@/lib/task-storage"
import { TaskColumn } from "@/components/task-column"
import { TaskModal } from "@/components/task-modal"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, Search, CheckCircle2 } from "@/components/icons"

export default function TaskManager() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [draggedTask, setDraggedTask] = useState<Task | null>(null)
  const [dragOverColumn, setDragOverColumn] = useState<Status | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadedTasks = getTasks()
    setTasks(loadedTasks)
    setFilteredTasks(loadedTasks)
    setIsLoading(false)
  }, [])

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredTasks(tasks)
    } else {
      const query = searchQuery.toLowerCase()
      const filtered = tasks.filter(
        (task) => task.title.toLowerCase().includes(query) || task.description.toLowerCase().includes(query),
      )
      setFilteredTasks(filtered)
    }
  }, [searchQuery, tasks])

  const handleAddTask = (taskData: Omit<Task, "id" | "createdAt">) => {
    const newTask = addTask(taskData)
    setTasks((prev) => [...prev, newTask])
  }

  const handleUpdateTask = (taskData: Omit<Task, "id" | "createdAt">) => {
    if (editingTask) {
      updateTask(editingTask.id, taskData)
      setTasks((prev) => prev.map((t) => (t.id === editingTask.id ? { ...t, ...taskData } : t)))
      setEditingTask(null)
    }
  }

  const handleDeleteTask = (id: string) => {
    if (confirm("هل أنت متأكد من حذف هذه المهمة؟")) {
      deleteTask(id)
      setTasks((prev) => prev.filter((t) => t.id !== id))
    }
  }

  const handleEditTask = (task: Task) => {
    setEditingTask(task)
    setIsModalOpen(true)
  }

  const handleDragStart = (e: React.DragEvent, task: Task) => {
    setDraggedTask(task)
    e.dataTransfer.effectAllowed = "move"
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = "move"
  }

  const handleDrop = (status: Status) => {
    if (draggedTask && draggedTask.status !== status) {
      updateTask(draggedTask.id, { status })
      setTasks((prev) => prev.map((t) => (t.id === draggedTask.id ? { ...t, status } : t)))
    }
    setDraggedTask(null)
    setDragOverColumn(null)
  }

  const getTasksByStatus = (status: Status) => {
    return filteredTasks.filter((task) => task.status === status)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mx-auto" />
          <p className="text-muted-foreground">جاري التحميل...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="bg-primary text-primary-foreground p-2 rounded-lg">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h1 className="text-2xl font-bold text-foreground">مدير المهام</h1>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative hidden sm:block">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="ابحث عن مهمة..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-10 w-64 bg-background"
                />
              </div>

              <ThemeToggle />

              <Button
                onClick={() => {
                  setEditingTask(null)
                  setIsModalOpen(true)
                }}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <Plus className="h-5 w-5 ml-2" />
                إضافة مهمة
              </Button>
            </div>
          </div>

          {/* Mobile Search */}
          <div className="relative sm:hidden mt-3">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="ابحث عن مهمة..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10 w-full bg-background"
            />
          </div>
        </div>
      </nav>

      {/* Main Board */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <TaskColumn
            title="قيد الانتظار"
            status="todo"
            tasks={getTasksByStatus("todo")}
            onEdit={handleEditTask}
            onDelete={handleDeleteTask}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragStart={handleDragStart}
            isDragOver={dragOverColumn === "todo"}
          />

          <TaskColumn
            title="قيد التنفيذ"
            status="inprogress"
            tasks={getTasksByStatus("inprogress")}
            onEdit={handleEditTask}
            onDelete={handleDeleteTask}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragStart={handleDragStart}
            isDragOver={dragOverColumn === "inprogress"}
          />

          <TaskColumn
            title="مكتملة"
            status="done"
            tasks={getTasksByStatus("done")}
            onEdit={handleEditTask}
            onDelete={handleDeleteTask}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragStart={handleDragStart}
            isDragOver={dragOverColumn === "done"}
          />
        </div>
      </main>

      {/* Task Modal */}
      <TaskModal
        open={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setEditingTask(null)
        }}
        onSave={editingTask ? handleUpdateTask : handleAddTask}
        task={editingTask}
      />

      {/* Footer */}
      <footer className="border-t border-border mt-12 py-6">
        <div className="container mx-auto px-4 text-center text-muted-foreground text-sm">
          <p>© 2025 مدير المهام. جميع الحقوق محفوظة.</p>
        </div>
      </footer>
    </div>
  )
}
