import { IsString, IsOptional, IsUUID, IsEnum, IsDateString } from 'class-validator';
import { TaskStatus, TaskPriority } from '../../database/entities/task.entity';

export class UpdateTaskDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(TaskStatus)
  @IsOptional()
  status?: TaskStatus;

  @IsEnum(TaskPriority)
  @IsOptional()
  priority?: TaskPriority;

  @IsUUID()
  @IsOptional()
  assignee_id?: string;

  @IsDateString()
  @IsOptional()
  due_date?: Date;
}
