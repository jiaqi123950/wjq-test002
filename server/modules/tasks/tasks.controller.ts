import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  Req,
  Headers,
} from '@nestjs/common';
import type { Request } from 'express';
import { TasksService } from './tasks.service';
import { CreateTaskDto, ListTasksQueryDto, UpdateTaskDto } from './tasks.dto';
import type { Task, TaskListResponse } from '@shared/api.interface';

@Controller('api/tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  async list(
    @Query() query: ListTasksQueryDto,
    @Headers('x-supabase-url') customUrl?: string,
    @Headers('x-supabase-key') customKey?: string,
  ): Promise<TaskListResponse> {
    return this.tasksService.list(query.priority, customUrl, customKey);
  }

  @Post()
  async create(
    @Body() dto: CreateTaskDto,
    @Headers('x-supabase-url') customUrl?: string,
    @Headers('x-supabase-key') customKey?: string,
  ): Promise<Task> {
    return this.tasksService.create(dto.title, dto.priority, customUrl, customKey);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateTaskDto,
    @Headers('x-supabase-url') customUrl?: string,
    @Headers('x-supabase-key') customKey?: string,
  ): Promise<Task> {
    const patch: { title?: string; priority?: '高' | '中' | '低'; completed?: boolean } = {};
    if (dto.title !== undefined) patch.title = dto.title;
    if (dto.priority !== undefined) patch.priority = dto.priority;
    if (dto.completed !== undefined) patch.completed = dto.completed;
    return this.tasksService.update(Number(id), patch, customUrl, customKey);
  }

  @Delete(':id')
  async remove(
    @Param('id') id: string,
    @Headers('x-supabase-url') customUrl?: string,
    @Headers('x-supabase-key') customKey?: string,
  ): Promise<void> {
    return this.tasksService.remove(Number(id), customUrl, customKey);
  }
}
