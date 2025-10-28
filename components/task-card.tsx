"use client"

import type React from "react"

import type { Task } from "@/lib/types"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Pencil, Trash2, Calendar, Flag } from "@/components/icons"
import { cn } from "@/lib/utils"

interface TaskCardProps {
  task: Task
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
  onDragStart: (e: React.DragEvent, task: Task) => void
}

const priorityColors = {
  low: "bg-[var(--color-priority-low)]",
  medium: "bg-[var(--color-priority-medium)]",
  high: "bg-[var(--color-priority-high)]",
}

const priorityLabels = {
  low: "منخفضة",
  medium: "متوسطة",
  high: "عالية",
}

export function TaskCard({ task, onEdit, onDelete, onDragStart }: TaskCardProps) {
  const isOverdue = new Date(task.deadline) < new Date()

  return (
    <Card
      draggable
      onDragStart={(e) => onDragStart(e, task)}
      className={cn(
        "task-card p-4 cursor-move hover:shadow-lg transition-all duration-200",
        "bg-card border-border hover:border-primary/50",
        isOverdue && "border-destructive/50",
      )}
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <h3 className="font-semibold text-card-foreground text-lg leading-tight flex-1">{task.title}</h3>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-primary"
            onClick={() => onEdit(task)}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-destructive"
            onClick={() => onDelete(task.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {task.description && <p className="text-sm text-muted-foreground mb-3 leading-relaxed">{task.description}</p>}

      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <div
            className={cn(
              "flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium",
              priorityColors[task.priority],
              "text-white",
            )}
          >
            <Flag className="h-3 w-3" />
            {priorityLabels[task.priority]}
          </div>
        </div>

        {task.deadline && (
          <div
            className={cn(
              "flex items-center gap-1.5 text-xs",
              isOverdue ? "text-destructive font-medium" : "text-muted-foreground",
            )}
          >
            <Calendar className="h-3 w-3" />
            {new Date(task.deadline).toLocaleDateString("ar-SA")}
          </div>
        )}
      </div>
    </Card>
  )
}
