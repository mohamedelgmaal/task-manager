"use client"

import type React from "react"

import type { Task, Status } from "@/lib/types"
import { TaskCard } from "./task-card"
import { cn } from "@/lib/utils"

interface TaskColumnProps {
  title: string
  status: Status
  tasks: Task[]
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
  onDrop: (status: Status) => void
  onDragOver: (e: React.DragEvent) => void
  onDragStart: (e: React.DragEvent, task: Task) => void
  isDragOver: boolean
}

const columnStyles = {
  todo: "bg-[var(--color-todo-bg)] border-[var(--color-todo-border)]",
  inprogress: "bg-[var(--color-inprogress-bg)] border-[var(--color-inprogress-border)]",
  done: "bg-[var(--color-done-bg)] border-[var(--color-done-border)]",
}

export function TaskColumn({
  title,
  status,
  tasks,
  onEdit,
  onDelete,
  onDrop,
  onDragOver,
  onDragStart,
  isDragOver,
}: TaskColumnProps) {
  return (
    <div
      className={cn(
        "flex flex-col rounded-xl border-2 p-4 min-h-[500px] transition-all duration-200",
        columnStyles[status],
        isDragOver && "drag-over scale-[1.02]",
      )}
      onDrop={() => onDrop(status)}
      onDragOver={onDragOver}
    >
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-border/50">
        <h2 className="text-xl font-bold text-foreground">{title}</h2>
        <span className="bg-muted text-muted-foreground px-3 py-1 rounded-full text-sm font-semibold">
          {tasks.length}
        </span>
      </div>

      <div className="flex flex-col gap-3 flex-1">
        {tasks.length === 0 ? (
          <div className="flex items-center justify-center h-full text-muted-foreground text-sm">لا توجد مهام</div>
        ) : (
          tasks.map((task) => (
            <TaskCard key={task.id} task={task} onEdit={onEdit} onDelete={onDelete} onDragStart={onDragStart} />
          ))
        )}
      </div>
    </div>
  )
}
