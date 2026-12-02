import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import type { Task, TaskFilter, TaskPriority } from '@shared/api.interface';

interface SupabaseTaskRow {
  id: number;
  title: string;
  priority: string;
  completed: boolean;
  created_at: string;
}

@Injectable()
export class TasksService {
  constructor(private readonly supabaseService: SupabaseService) {}

  async list(
    filter: TaskFilter | undefined,
    customUrl?: string,
    customKey?: string,
  ): Promise<{ items: Task[] }> {
    const supabase = this.supabaseService.getClient(customUrl, customKey);
    let query = supabase
      .from('tasks')
      .select('id, title, priority, completed, created_at')
      .order('created_at', { ascending: false });

    if (filter && filter !== 'all') {
      query = query.eq('priority', filter);
    }

    const { data, error } = await query;
    if (error) {
      throw new Error(`Supabase 查询失败: ${error.message}`);
    }

    const rows = (data ?? []) as SupabaseTaskRow[];
    const items: Task[] = rows.map((row: SupabaseTaskRow) => ({
      id: row.id,
      title: row.title,
      priority: row.priority as TaskPriority,
      completed: row.completed,
      createdAt: row.created_at,
    }));

    return { items };
  }

  async create(
    title: string,
    priority: TaskPriority,
    customUrl?: string,
    customKey?: string,
  ): Promise<Task> {
    const supabase = this.supabaseService.getClient(customUrl, customKey);
    const { data, error } = await supabase
      .from('tasks')
      .insert({ title, priority, completed: false })
      .select('id, title, priority, completed, created_at')
      .single();

    if (error) {
      throw new Error(`Supabase 创建失败: ${error.message}`);
    }

    const row = data as SupabaseTaskRow;
    return {
      id: row.id,
      title: row.title,
      priority: row.priority as TaskPriority,
      completed: row.completed,
      createdAt: row.created_at,
    };
  }

  async update(
    id: number,
    patch: { title?: string; priority?: TaskPriority; completed?: boolean },
    customUrl?: string,
    customKey?: string,
  ): Promise<Task> {
    const supabase = this.supabaseService.getClient(customUrl, customKey);
    const { data, error } = await supabase
      .from('tasks')
      .update(patch)
      .eq('id', id)
      .select('id, title, priority, completed, created_at')
      .single();

    if (error) {
      throw new Error(`Supabase 更新失败: ${error.message}`);
    }
    if (!data) {
      throw new Error('任务不存在');
    }

    const row = data as SupabaseTaskRow;
    return {
      id: row.id,
      title: row.title,
      priority: row.priority as TaskPriority,
      completed: row.completed,
      createdAt: row.created_at,
    };
  }

  async remove(
    id: number,
    customUrl?: string,
    customKey?: string,
  ): Promise<void> {
    const supabase = this.supabaseService.getClient(customUrl, customKey);
    const { error } = await supabase.from('tasks').delete().eq('id', id);

    if (error) {
      throw new Error(`Supabase 删除失败: ${error.message}`);
    }
  }
}
