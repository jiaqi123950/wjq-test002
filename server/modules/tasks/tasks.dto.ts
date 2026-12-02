import { IsString, IsIn, IsOptional, IsBoolean, MinLength } from 'class-validator';
import { Type } from 'class-transformer';
import { TASK_PRIORITIES } from '@shared/api.interface';
import type { CreateTaskRequest, TaskPriority, UpdateTaskRequest } from '@shared/api.interface';

export class CreateTaskDto implements CreateTaskRequest {
  @IsString()
  @MinLength(1)
  title!: string;

  @IsString()
  @IsIn(TASK_PRIORITIES)
  priority!: '高' | '中' | '低';
}

export class UpdateTaskDto implements UpdateTaskRequest {
  @IsOptional()
  @IsString()
  @MinLength(1)
  title?: string;

  @IsOptional()
  @IsString()
  @IsIn(TASK_PRIORITIES)
  priority?: '高' | '中' | '低';

  @IsOptional()
  @IsBoolean()
  completed?: boolean;
}

export class ListTasksQueryDto {
  @IsOptional()
  @IsString()
  @IsIn(TASK_PRIORITIES)
  priority?: TaskPriority;
}
