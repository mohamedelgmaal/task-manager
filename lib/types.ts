export type Priority = "low" | "medium" | "high"
export type Status = "todo" | "inprogress" | "done"

export interface Task {
  id: string
  title: string
  description: string
  priority: Priority
  deadline: string
  status: Status
  createdAt: string
}
