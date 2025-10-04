import { Request, Response, NextFunction } from 'express';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

export class TasksController {
    private readonly tasksService = new TasksService();

    createTask = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = (req.user as any).id;
            const task = await this.tasksService.createTask(req.body as CreateTaskDto, userId);
            res.status(201).json(task);
        } catch (error) {
            next(error);
        }
    };

    getTasks = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { page, limit, sortBy, sortOrder, ...filters } = req.query;
            const pagination = { 
                page: page ? +page : 1, 
                limit: limit ? +limit : 10,
                sortBy: sortBy as string,
                sortOrder: sortOrder as 'ASC' | 'DESC'
            };
            const paginatedTasks = await this.tasksService.findAll(filters, pagination);
            res.status(200).json(paginatedTasks);
        } catch (error) {
            next(error);
        }
    };

    getTaskById = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const task = await this.tasksService.getTaskById(req.params.id);
            res.status(200).json(task);
        } catch (error) {
            next(error);
        }
    };

    updateTask = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const task = await this.tasksService.updateTask(req.params.id, req.body as UpdateTaskDto);
            res.status(200).json(task);
        } catch (error) {
            next(error);
        }
    };

    deleteTask = async (req: Request, res: Response, next: NextFunction) => {
        try {
            await this.tasksService.deleteTask(req.params.id);
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    };
}
