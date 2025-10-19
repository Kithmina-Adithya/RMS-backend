import { validationMiddleware } from "../middlewares/validation.middleware";
import express, { Request, Response } from 'express';
import { ErrorHttpStatusCode } from "../../config/error.http.status.codes";
import { SuccessHttpStatusCode } from "../../config/success.http.status.codes";
import { ScheduleInterviewImpl } from "../../domain/use-cases/Interview_use_cases/schedule-interview";
import { PostgreSQLRoleDataSource } from "../../data/data-sources/postgresql/role-data-source";
import { AppDataSource } from "../../infrastructure/connection/datasource";
import { UserRepositoryImpl } from "../../domain/repositories/user-repository";
import { PostgreSQLUserDataSource } from "../../data/data-sources/postgresql/user-data-source";
import { UserEntity } from "../../infrastructure/entities/user-entity";
import { InterviewRepositoryImpl } from "../../data/data-sources/postgresql/interview-data-source";
import { ActivityLogService } from "../../domain/services/Activity_Logs/activity-log-service";
import { ActivityLogRepositoryImpl } from "../../domain/repositories/activity-log-repository";
import { ActivityLogDataSourceImpl } from "../../data/data-sources/postgresql/activity-log-data-source";
import { ActivityLogEntity } from "../../infrastructure/entities/activity-log-entity";
import { ApplicationRepositoryImpl } from "../../data/data-sources/postgresql/application-data-source";

export default function InterviewRouter() {
    const interviewRouter = express.Router();
    // Define interview-related routes here

    // User injection
    const userRepository = AppDataSource.getRepository(UserEntity);
    const userDataSource = new PostgreSQLUserDataSource(userRepository);
    const userRepositoryImpl = new UserRepositoryImpl(userDataSource);
    
    // Activity Log setup
    const activityLogRepository = AppDataSource.getRepository(ActivityLogEntity);
    const activityLogDataSource = new ActivityLogDataSourceImpl(activityLogRepository);
    const activityLogRepositoryImpl = new ActivityLogRepositoryImpl(activityLogDataSource);
    const activityLogService = new ActivityLogService(activityLogRepositoryImpl);

    // Interview Use Case injection
    const interviewRepository = new InterviewRepositoryImpl();

    // Application Use Case injection
    const applicationRepository = new ApplicationRepositoryImpl();

    const scheduleInterviewUseCase = new ScheduleInterviewImpl(interviewRepository, applicationRepository, userRepositoryImpl, activityLogService);

    // schedule an interview
    interviewRouter.post('/schedule', async (req: Request, res: Response) => {
        try {
            // Get the body 
            const scheduleInterviews = await scheduleInterviewUseCase.execute(req.body);
            res.status(SuccessHttpStatusCode.OK).json({
                data: scheduleInterviews,
                message: 'Interview scheduled successfully.',
                success: true
            });
        } catch (error) {
            console.error('Error scheduling interview:', error);
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                message: 'Internal server error while scheduling interview.',
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error occurred.'
            });
        }
    });

    return interviewRouter;
}