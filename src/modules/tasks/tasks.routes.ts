import { Router } from 'express';
import { TasksController } from './tasks.controller';
import { jwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { validationMiddleware } from '../../common/middleware/validation.middleware';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

const tasksRouter = Router();
const tasksController = new TasksController();

// All task routes require authentication
tasksRouter.use(jwtAuthGuard);

tasksRouter.post('/', validationMiddleware(CreateTaskDto), tasksController.createTask);
tasksRouter.get('/', tasksController.getTasks);
tasksRouter.get('/:id', tasksController.getTaskById);
tasksRouter.put('/:id', validationMiddleware(UpdateTaskDto), tasksController.updateTask);
tasksRouter.delete('/:id', tasksController.deleteTask);

export { tasksRouter };
