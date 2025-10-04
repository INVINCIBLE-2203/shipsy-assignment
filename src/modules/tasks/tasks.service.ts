import { Brackets } from 'typeorm';
import { AppDataSource } from '../../config/database.config';
import { Task, TaskStatus, TaskPriority } from '../../database/entities/task.entity';
import { createPaginatedResponse, PaginatedResponse, PaginationParams } from '../../utils/pagination.util';
import { AppError } from '../../common/AppError';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

export interface TaskFilterParams {
    status?: TaskStatus[];
    priority?: TaskPriority[];
    assigneeId?: string[];
    projectId?: string;
    dueDate?: { from?: Date; to?: Date };
    search?: string;
    customProperties?: Record<string, any>;
}

export class TasksService {
    private readonly taskRepository = AppDataSource.getRepository(Task);

    async createTask(createTaskDto: CreateTaskDto, createdBy: string): Promise<Task> {
        const task = this.taskRepository.create({ ...createTaskDto, created_by: createdBy });
        return this.taskRepository.save(task);
    }

    async getTaskById(id: string): Promise<Task> {
        const task = await this.taskRepository.findOne({ where: { id }, relations: ['assignee', 'createdBy', 'project'] });
        if (!task) {
            throw new AppError(404, 'Task not found');
        }
        return task;
    }

    async updateTask(id: string, updateTaskDto: UpdateTaskDto): Promise<Task> {
        const task = await this.getTaskById(id);
        Object.assign(task, updateTaskDto);
        if (updateTaskDto.status === TaskStatus.DONE) {
            task.completed_at = new Date();
        }
        return this.taskRepository.save(task);
    }

    async deleteTask(id: string): Promise<void> {
        const result = await this.taskRepository.delete(id);
        if (result.affected === 0) {
            throw new AppError(404, 'Task not found');
        }
    }

    async findAll(
        filters: TaskFilterParams,
        pagination: PaginationParams
    ): Promise<PaginatedResponse<Task>> {
        const queryBuilder = this.taskRepository.createQueryBuilder('task');

        // --- Filtering ---
        if (filters.projectId) {
            queryBuilder.andWhere('task.project_id = :projectId', { projectId: filters.projectId });
        }
        if (filters.status?.length) {
            queryBuilder.andWhere('task.status IN (:...status)', { status: filters.status });
        }
        if (filters.priority?.length) {
            queryBuilder.andWhere('task.priority IN (:...priority)', { priority: filters.priority });
        }
        if (filters.assigneeId?.length) {
            queryBuilder.andWhere('task.assignee_id IN (:...assigneeId)', { assigneeId: filters.assigneeId });
        }
        if (filters.dueDate?.from) {
            queryBuilder.andWhere('task.due_date >= :from', { from: filters.dueDate.from });
        }
        if (filters.dueDate?.to) {
            queryBuilder.andWhere('task.due_date <= :to', { to: filters.dueDate.to });
        }
        if (filters.search) {
            queryBuilder.andWhere(
                new Brackets(qb => {
                    qb.where('task.title ILIKE :search', { search: `%${filters.search}%` })
                      .orWhere('task.description ILIKE :search', { search: `%${filters.search}%` });
                })
            );
        }
        // Note: Custom property filtering would be more complex and require dynamic joins.
        // This is a placeholder for that logic.

        // --- Sorting ---
        const sortBy = pagination.sortBy || 'created_at';
        const sortOrder = pagination.sortOrder || 'DESC';
        queryBuilder.orderBy(`task.${sortBy}`, sortOrder);

        // --- Pagination ---
        const page = pagination.page || 1;
        const limit = pagination.limit || 10;
        const skip = (page - 1) * limit;
        queryBuilder.skip(skip).take(limit);

        const [tasks, total] = await queryBuilder.getManyAndCount();

        return createPaginatedResponse(tasks, total, { page, limit });
    }
}
