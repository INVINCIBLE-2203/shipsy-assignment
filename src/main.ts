import 'reflect-metadata';
import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import passport from 'passport';
import { appConfig } from './config/app.config';
import { AppDataSource } from './config/database.config';
import { authRouter } from './modules/auth/auth.routes';
import { globalErrorHandler } from './common/middleware/error.middleware';
import { applyJwtStrategy } from './modules/auth/guards/jwt.strategy';

async function bootstrap() {
  const app: Application = express();

  // --- Middleware ---
  app.use(helmet());
  app.use(cors({ origin: '*' })); // Configure for production
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  
  app.use(passport.initialize());
  applyJwtStrategy(passport);

  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use(limiter);

  // --- API Routes ---
  app.use('/api/auth', authRouter);
  app.use('/api/tasks', tasksRouter);
  // ... other module routes

  // --- Global Error Handler ---
  // This must be after all routes
  app.use(globalErrorHandler);

  // --- Database Connection ---
  try {
    await AppDataSource.initialize();
    console.log('Database connection has been initialized!');
  } catch (error) {
    console.error('Error during database initialization:', error);
    process.exit(1);
  }


  // --- Start Server ---
  app.listen(appConfig.port, () => {
    console.log(`Server is running on http://localhost:${appConfig.port}`);
  });
}

bootstrap();
