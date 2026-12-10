import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Plus, Calendar, CheckSquare, Circle, Clock, Check } from "lucide-react";
import type { ActionItem } from "@/lib/types";

export default function Tasks() {
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const { toast } = useToast();

  const { data: tasks = [], isLoading } = useQuery<ActionItem[]>({
    queryKey: ["/api/tasks"],
  });

  const createTaskMutation = useMutation({
    mutationFn: (title: string) => apiRequest("POST", "/api/tasks", { title }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      setNewTaskTitle("");
      toast({ title: "Task created", description: "Your new task has been added." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create task", variant: "destructive" });
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: ({ id, ...data }: { id: number; status?: string; title?: string }) =>
      apiRequest("PATCH", `/api/tasks/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update task", variant: "destructive" });
    },
  });

  const handleCreateTask = () => {
    if (!newTaskTitle.trim()) return;
    createTaskMutation.mutate(newTaskTitle.trim());
  };

  const handleStatusChange = (taskId: number, currentStatus: string) => {
    const nextStatus = currentStatus === "open" ? "in_progress" : currentStatus === "in_progress" ? "done" : "open";
    updateTaskMutation.mutate({ id: taskId, status: nextStatus });
  };

  const openTasks = tasks.filter((t) => t.status === "open");
  const inProgressTasks = tasks.filter((t) => t.status === "in_progress");
  const doneTasks = tasks.filter((t) => t.status === "done");

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "open":
        return <Circle className="h-4 w-4 text-muted-foreground" />;
      case "in_progress":
        return <Clock className="h-4 w-4 text-chart-1" />;
      case "done":
        return <Check className="h-4 w-4 text-chart-2" />;
      default:
        return <Circle className="h-4 w-4" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "open":
        return <Badge variant="secondary">Open</Badge>;
      case "in_progress":
        return <Badge className="bg-chart-1/20 text-chart-1 hover:bg-chart-1/30">In Progress</Badge>;
      case "done":
        return <Badge className="bg-chart-2/20 text-chart-2 hover:bg-chart-2/30">Done</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const TaskItem = ({ task }: { task: ActionItem }) => (
    <div
      className={`flex items-center gap-3 rounded-lg border bg-card p-4 transition-opacity ${
        task.status === "done" ? "opacity-60" : ""
      }`}
      data-testid={`task-${task.id}`}
    >
      <button
        onClick={() => handleStatusChange(task.id, task.status)}
        className="shrink-0"
        data-testid={`button-toggle-task-${task.id}`}
      >
        {getStatusIcon(task.status)}
      </button>
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium ${task.status === "done" ? "line-through" : ""}`}>
          {task.title}
        </p>
        {task.dueDate && (
          <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" />
            {new Date(task.dueDate).toLocaleDateString()}
          </div>
        )}
      </div>
      <Select
        value={task.status}
        onValueChange={(value) => updateTaskMutation.mutate({ id: task.id, status: value })}
      >
        <SelectTrigger className="w-32" data-testid={`select-status-${task.id}`}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="open">Open</SelectItem>
          <SelectItem value="in_progress">In Progress</SelectItem>
          <SelectItem value="done">Done</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );

  return (
    <div className="container mx-auto max-w-4xl py-8 px-6">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight" style={{ letterSpacing: "-0.02em" }}>
          My Tasks
        </h1>
        <p className="mt-1 text-muted-foreground">
          Manage your action items and track your progress.
        </p>
      </div>

      <Card className="mb-8">
        <CardContent className="p-4">
          <div className="flex gap-2">
            <Input
              placeholder="Add a new task..."
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreateTask()}
              data-testid="input-new-task"
            />
            <Button
              onClick={handleCreateTask}
              disabled={!newTaskTitle.trim() || createTaskMutation.isPending}
              data-testid="button-add-task"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Task
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-semibold" style={{ fontVariantNumeric: "tabular-nums" }}>
              {openTasks.length}
            </p>
            <p className="text-sm text-muted-foreground">Open</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-semibold text-chart-1" style={{ fontVariantNumeric: "tabular-nums" }}>
              {inProgressTasks.length}
            </p>
            <p className="text-sm text-muted-foreground">In Progress</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-semibold text-chart-2" style={{ fontVariantNumeric: "tabular-nums" }}>
              {doneTasks.length}
            </p>
            <p className="text-sm text-muted-foreground">Completed</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all" data-testid="tab-all-tasks">All ({tasks.length})</TabsTrigger>
          <TabsTrigger value="open" data-testid="tab-open-tasks">Open ({openTasks.length})</TabsTrigger>
          <TabsTrigger value="in_progress" data-testid="tab-in-progress-tasks">In Progress ({inProgressTasks.length})</TabsTrigger>
          <TabsTrigger value="done" data-testid="tab-done-tasks">Done ({doneTasks.length})</TabsTrigger>
        </TabsList>

        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : (
          <>
            <TabsContent value="all" className="space-y-3">
              {tasks.length === 0 ? (
                <div className="py-12 text-center">
                  <CheckSquare className="mx-auto h-12 w-12 text-muted-foreground/30" />
                  <h3 className="mt-4 text-lg font-medium">No tasks yet</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Add your first task to get started
                  </p>
                </div>
              ) : (
                tasks.map((task) => <TaskItem key={task.id} task={task} />)
              )}
            </TabsContent>

            <TabsContent value="open" className="space-y-3">
              {openTasks.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">No open tasks</p>
              ) : (
                openTasks.map((task) => <TaskItem key={task.id} task={task} />)
              )}
            </TabsContent>

            <TabsContent value="in_progress" className="space-y-3">
              {inProgressTasks.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">No tasks in progress</p>
              ) : (
                inProgressTasks.map((task) => <TaskItem key={task.id} task={task} />)
              )}
            </TabsContent>

            <TabsContent value="done" className="space-y-3">
              {doneTasks.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">No completed tasks</p>
              ) : (
                doneTasks.map((task) => <TaskItem key={task.id} task={task} />)
              )}
            </TabsContent>
          </>
        )}
      </Tabs>
    </div>
  );
}
