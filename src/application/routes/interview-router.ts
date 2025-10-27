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
import { InterviewEmailService } from "../../domain/services/Email/interview-email-service";
import { NodemailerEmailProvider } from "../../infrastructure/services/nodemailer-email-provider";
import { CandidateDataSourceImpl } from "../../data/data-sources/postgresql/candidate-data-source";
import { CandidateEntity } from "../../infrastructure/entities/candidates-entity";
import { InterviewProcessEntity } from "../../infrastructure/entities/interview-process-entity";
import { InterviewEntity } from "../../infrastructure/entities/interview-entity";
import { ToggleInterviewStatusImpl } from "../../domain/use-cases/Interview_use_cases/toggle-interview-status";
import { AddFeedbackToInterview } from "../../domain/use-cases/Interview_use_cases/add-feedback";
import { ApplicationEntity } from "../../infrastructure/entities/application-entity";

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

    // Candidate Use Case injection
    const candidateRepository = AppDataSource.getRepository(CandidateEntity);
    const interviewProcessRepository = AppDataSource.getRepository(InterviewProcessEntity);
    const interviewEntityRepository = AppDataSource.getRepository(InterviewEntity);
    const applicationEntityRepository = AppDataSource.getRepository(ApplicationEntity);
    const candidateDataSource = new CandidateDataSourceImpl(candidateRepository, interviewProcessRepository, interviewEntityRepository, applicationEntityRepository);

    // Email Service injection
    const emailProvider = new NodemailerEmailProvider();
    const emailService = new InterviewEmailService(emailProvider);

    const scheduleInterviewUseCase = new ScheduleInterviewImpl(
        interviewRepository, 
        applicationRepository, 
        userRepositoryImpl,
        candidateDataSource,
        activityLogService, 
        emailService
    );

    const toggleInterviewStatusUseCase = new ToggleInterviewStatusImpl(interviewRepository, activityLogService);
    const AddFeedbackToInterviewUseCase = new AddFeedbackToInterview(interviewRepository, activityLogService);

    // schedule an interview
    interviewRouter.put('/schedule', async (req: Request, res: Response) => {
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

    interviewRouter.put('/toggle-status', async (req: Request, res: Response) => {
        try {
            const scheduledInterview = await toggleInterviewStatusUseCase.execute(req.body);
            res.status(SuccessHttpStatusCode.OK).json({
                data: scheduledInterview,
                message: 'Interview status toggled successfully.',
                success: true
            });
        } catch (error) {
            console.error('Error toggling interview status:', error);
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                message: 'Internal server error while toggling interview status.',
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error occurred.'
            });
        }
    });

    interviewRouter.post('/feedback', async (req: Request, res: Response) => {
        try {
            const addFeedback = await AddFeedbackToInterviewUseCase.execute(req.body);
            res.status(SuccessHttpStatusCode.OK).json({
                data: addFeedback,
                message: 'Interview feedback submitted successfully.',
                success: true
            });
        } catch (error) {
            console.error('Error submitting interview feedback:', error);
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                message: 'Internal server error while submitting interview feedback.',
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error occurred.'
            });
        }
    });

    return interviewRouter;
}