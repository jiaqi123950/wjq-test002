import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Check, Trash2, ListTodo, AlertCircle } from 'lucide-react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';

import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import { Badge } from '@client/src/components/ui/badge';
import { Skeleton } from '@client/src/components/ui/skeleton';
import SupabaseConfigPanel from '@client/src/components/SupabaseConfigPanel';
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from '@client/src/api/tasks';
import {
  TASK_PRIORITIES,
  TASK_PRIORITY_LABELS,
  TASK_FILTERS,
} from '@shared/api.interface';
import type { Task, TaskPriority, TaskFilter } from '@shared/api.interface';

const priorityBadgeClass: Record<TaskPriority, string> = {
  '高': 'bg-status-high text-status-high-foreground border-transparent',
  '中': 'bg-status-medium text-status-medium-foreground border-transparent',
  '低': 'bg-status-low text-status-low-foreground border-transparent',
};

const filterLabel: Record<TaskFilter, string> = {
  all: '全部',
  '高': '高',
  '中': '中',
  '低': '低',
};

export default function TaskPage() {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('中');
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [configKey, setConfigKey] = useState(0);

  const handleConfigChange = () => {
    setConfigKey((k) => k + 1);
    queryClient.invalidateQueries({ queryKey: ['tasks'] });
  };

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['tasks', filter, configKey],
    queryFn: async () => getTasks(filter),
  });

  const createMutation = useMutation({
    mutationFn: (newTask: { title: string; priority: TaskPriority }) =>
      createTask({ title: newTask.title, priority: newTask.priority }),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      setTitle('');
      setPriority('中');
      toast.success('任务添加成功');
    },
    onError: (err: unknown) => {
      const message =
        err instanceof Error ? err.message : '添加失败';
      logger.error('添加任务失败', err);
      toast.error(message);
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, current }: { id: number; current: boolean }) =>
      updateTask(id, { completed: !current }),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
    onError: (err: unknown) => {
      const message =
        err instanceof Error ? err.message : '操作失败';
      logger.error('切换任务状态失败', err);
      toast.error(message);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteTask(id),
    retry: false,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('任务已删除');
    },
    onError: (err: unknown) => {
      const message =
        err instanceof Error ? err.message : '删除失败';
      logger.error('删除任务失败', err);
      toast.error(message);
    },
  });

  const handleAdd = () => {
    if (!title.trim()) return;
    createMutation.mutate({ title: title.trim(), priority });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleAdd();
    }
  };

  const errorMessage = error instanceof Error ? error.message : '';

  return (
    <div className="min-h-screen bg-background py-8 px-4 md:px-8">
      <div className="mx-auto max-w-2xl rise">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-primary/10">
              <ListTodo className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground font-display">
                任务管理
              </h1>
              <p className="text-sm text-muted-foreground">
                管理你的待办事项，按优先级排序
              </p>
            </div>
          </div>
          <SupabaseConfigPanel onConfigChange={handleConfigChange} />
        </div>

        {isError && (
          <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-4 mb-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-medium text-destructive">加载任务失败</p>
                <p className="text-sm text-muted-foreground mt-1">
                  错误信息：{errorMessage}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  请检查 Supabase 配置和 tasks 表是否已创建。
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={() => refetch()}>
                重试
              </Button>
            </div>
          </div>
        )}

        <div className="bg-card rounded-xl border border-border p-4 shadow-sm mb-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <Input
              placeholder="输入任务内容..."
              value={title}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setTitle(e.target.value)
              }
              onKeyDown={handleKeyDown}
              className="flex-1"
            />
            <div className="flex gap-2">
              <Select
                value={priority}
                onValueChange={(val: string) =>
                  setPriority(val as TaskPriority)
                }
              >
                <SelectTrigger className="w-24">
                  <SelectValue placeholder="优先级" />
                </SelectTrigger>
                <SelectContent>
                  {TASK_PRIORITIES.map((p: TaskPriority) => (
                    <SelectItem key={p} value={p}>
                      {TASK_PRIORITY_LABELS[p]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                onClick={handleAdd}
                disabled={!title.trim() || createMutation.isPending}
              >
                <Plus className="w-4 h-4" />
                添加
              </Button>
            </div>
          </div>
        </div>

        <div className="flex gap-2 mb-4">
          {TASK_FILTERS.map((f: TaskFilter) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                filter === f
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-secondary-foreground hover:bg-accent'
              }`}
            >
              {filterLabel[f]}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {isLoading && <TaskListSkeleton />}
          {!isLoading && data?.items.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <ListTodo className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>暂无任务</p>
              <p className="text-sm mt-1">添加一个任务开始吧</p>
            </div>
          )}
          {!isLoading &&
            data?.items.map((task: Task, index: number) => (
              <TaskItem
                key={task.id}
                task={task}
                index={index}
                onToggle={() =>
                  toggleMutation.mutate({
                    id: task.id,
                    current: task.completed,
                  })
                }
                onDelete={() => deleteMutation.mutate(task.id)}
              />
            ))}
        </div>
      </div>
    </div>
  );
}

interface TaskItemProps {
  task: Task;
  index: number;
  onToggle: () => void;
  onDelete: () => void;
}

function TaskItem({ task, index, onToggle, onDelete }: TaskItemProps) {
  return (
    <div
      className={`task-card priority-${task.priority} bg-card rounded-xl border border-border p-4 pl-5 rise`}
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="flex items-center gap-3">
        <button
          onClick={onToggle}
          className={`flex-shrink-0 w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${
            task.completed
              ? 'bg-status-done border-status-done text-status-done-foreground'
              : 'border-input hover:border-primary'
          }`}
          aria-label={task.completed ? '标记为未完成' : '标记为已完成'}
        >
          {task.completed && <Check className="w-3 h-3" />}
        </button>

        <div className="flex-1 min-w-0">
          <p
            className={`text-sm font-medium ${
              task.completed ? 'task-title-completed' : 'text-foreground'
            }`}
          >
            {task.title}
          </p>
        </div>

        <Badge
          className={`${priorityBadgeClass[task.priority]} rounded-full`}
        >
          {TASK_PRIORITY_LABELS[task.priority]}
        </Badge>

        <Button
          variant="ghost"
          size="icon"
          onClick={onDelete}
          aria-label="删除任务"
          className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}

function TaskListSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 5 }).map((_: unknown, i: number) => (
        <div key={i} className="bg-card rounded-xl border border-border p-4 pl-5">
          <div className="flex items-center gap-3">
            <Skeleton className="w-5 h-5 rounded-md flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-2/3" />
            </div>
            <Skeleton className="h-5 w-10 rounded-full" />
            <Skeleton className="w-9 h-9 rounded-md" />
          </div>
        </div>
      ))}
    </div>
  );
}
