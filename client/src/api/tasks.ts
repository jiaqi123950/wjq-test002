import { axiosForBackend } from '@lark-apaas/client-toolkit/utils/getAxiosForBackend';
import { getSupabaseConfig, isUsingDefaultConfig } from '@client/src/utils/supabase';
import type {
  Task,
  TaskListResponse,
  CreateTaskRequest,
  UpdateTaskRequest,
  TaskFilter,
} from '@shared/api.interface';

function getCustomHeaders(): Record<string, string> {
  if (isUsingDefaultConfig()) {
    return {};
  }
  const config = getSupabaseConfig();
  return {
    'x-supabase-url': config.url,
    'x-supabase-key': config.anonKey,
  };
}

export async function getTasks(
  priority?: TaskFilter,
): Promise<TaskListResponse> {
  const params = priority && priority !== 'all' ? { priority } : {};
  const response = await axiosForBackend.get('/api/tasks', {
    params,
    headers: getCustomHeaders(),
  });
  return response.data;
}

export async function createTask(data: CreateTaskRequest): Promise<Task> {
  const response = await axiosForBackend.post('/api/tasks', data, {
    headers: getCustomHeaders(),
  });
  return response.data;
}

export async function updateTask(
  id: number,
  data: UpdateTaskRequest,
): Promise<Task> {
  const response = await axiosForBackend.patch(`/api/tasks/${id}`, data, {
    headers: getCustomHeaders(),
  });
  return response.data;
}

export async function deleteTask(id: number): Promise<void> {
  await axiosForBackend.delete(`/api/tasks/${id}`, {
    headers: getCustomHeaders(),
  });
}
