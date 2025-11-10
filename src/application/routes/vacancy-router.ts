import express, { application, Request, Response } from 'express';
import successCodes from "../../config/success.codes";
import { GetActiveVacanciesByDepartmentIdUseCase, GetActiveVacanciesUseCase, GetAllVacanciesUseCase, GetAllVacancyCardsUseCase, GetApplicationIdsByVacancyIdUseCase, GetSelectorsByVacancyIdUseCase, GetVacancyByDepartmentIdUseCase, GetVacancyByIdUseCase } from '../../domain/use-cases/vacancy_use_cases/get-all-vacancy-details';
import { VacancyRepositoryImpl } from '../../data/data-sources/postgresql/vacancy-data-source';
import { validationMiddleware } from '../middlewares/validation.middleware';
import { createVacancyValidation, updateCareerPageDetailsValidation, updateVacancyValidation } from '../../validations/Vacancy';
import { CreateVacancy } from '../../domain/use-cases/vacancy_use_cases/create-vacancy';
import { UserRepositoryImpl } from '../../domain/repositories/user-repository';
import { PostgreSQLUserDataSource } from '../../data/data-sources/postgresql/user-data-source';
import { AppDataSource } from '../../infrastructure/connection/datasource';
import { UserEntity } from '../../infrastructure/entities/user-entity';
import { JobProfileRepositoryImpl } from '../../data/data-sources/postgresql/job-profile-data-source';
import { ActivityLogService } from '../../domain/services/Activity_Logs/activity-log-service';
import { ActivityLogRepositoryImpl } from '../../domain/repositories/activity-log-repository';
import { ActivityLogDataSourceImpl } from '../../data/data-sources/postgresql/activity-log-data-source';
import { ActivityLogEntity } from '../../infrastructure/entities/activity-log-entity';
import { ErrorMessages } from '../../config/error.messages';
import { UpdateVacancy } from '../../domain/use-cases/vacancy_use_cases/update-vacancy';
import { RemoveVacancy } from '../../domain/use-cases/vacancy_use_cases/remove-vacancy';
import { NodemailerEmailProvider } from '../../infrastructure/services/nodemailer-email-provider';
import { InterviewEmailService } from '../../domain/services/Email/interview-email-service';
import { InterviewRepositoryImpl } from '../../data/data-sources/postgresql/interview-data-source';
import { InterviewEntity } from '../../infrastructure/entities/interview-entity';
import { assign } from 'nodemailer/lib/shared';
import { AssignApplicationsToSelectors } from '../../domain/use-cases/vacancy_use_cases/assign-selectors';
import { ApplicationRepositoryImpl } from '../../data/data-sources/postgresql/application-data-source';
import { VacancySchedulerService } from '../../domain/services/Scheduler/vacancySchedular';
import winston from 'winston';
import { DeleteUpcomingVacancy } from '../../domain/use-cases/vacancy_use_cases/delete-vacancy';
import { SelectorRepositoryImpl } from '../../data/data-sources/postgresql/selector-data-source';
import { InterviewProcessRepositoryImpl } from '../../data/data-sources/postgresql/interview-process-data-source';
import { ApplicationDistributionService } from '../../infrastructure/services/Application-distribution-service';
import { NotificationEntity } from '../../infrastructure/entities/notification-entity';
import { NotificationRepositoryImpl } from '../../data/data-sources/postgresql/notification-data-source';
import { NotificationService } from '../../domain/services/Notification/notification-service';
import { AutoAssignSelectors } from '../../domain/use-cases/vacancy_use_cases/auto-assign-selectors';
import { UpdateCareerPageVacancy } from '../../domain/use-cases/vacancy_use_cases/update-career-page';

export default function VacancyRouter() {
    const vacancyRouter = express.Router();

    // Vacancy injection
    const vacancyRepository = new VacancyRepositoryImpl();

    // User injection
    const userRepository = AppDataSource.getRepository(UserEntity);
    const userDataSource = new PostgreSQLUserDataSource(userRepository);
    const userRepositoryImpl = new UserRepositoryImpl(userDataSource);

    // Activity Log setup
    const activityLogRepository = AppDataSource.getRepository(ActivityLogEntity);
    const activityLogDataSource = new ActivityLogDataSourceImpl(activityLogRepository);
    const activityLogRepositoryImpl = new ActivityLogRepositoryImpl(activityLogDataSource);
    const activityLogService = new ActivityLogService(activityLogRepositoryImpl);

    // Email service setup
    const emailProvider = new NodemailerEmailProvider();
    const interviewEmailService = new InterviewEmailService(emailProvider);

    // Interview injection
    const interviewRepositoryImpl = new InterviewRepositoryImpl();

    // Job Profile injection
    const jobProfileRepository = new JobProfileRepositoryImpl();

    // Application injection
    const applicationRepository = new ApplicationRepositoryImpl();

    // Selector injection
    const selectorRepositoryImpl = new SelectorRepositoryImpl();

    // Interview Process injection
    const interviewProcessRepositoryImpl = new InterviewProcessRepositoryImpl();

    // Application Assignment service
    const applicationDistributionService = new ApplicationDistributionService(applicationRepository, selectorRepositoryImpl, vacancyRepository);

    // Notification service setup
    const notificationRepository = AppDataSource.getRepository(NotificationEntity);
    const notificationDataSource = new NotificationRepositoryImpl(notificationRepository, userRepository);
    const notificationsService = new NotificationService(notificationDataSource);

    const createVacancyUseCase = new CreateVacancy(
        vacancyRepository, 
        userRepositoryImpl, 
        jobProfileRepository, 
        activityLogService,
        selectorRepositoryImpl,
        applicationDistributionService,
        applicationRepository,
        notificationsService
    );
    const updateVacancyUseCase = new UpdateVacancy(
        vacancyRepository, 
        userRepositoryImpl, 
        jobProfileRepository, 
        activityLogService,
        selectorRepositoryImpl,
        notificationsService
    );
    const removeVacancyUseCase = new RemoveVacancy(
        vacancyRepository, 
        userRepositoryImpl, 
        interviewRepositoryImpl, 
        interviewEmailService, 
        activityLogService,
        notificationsService
    );
    const deleteUpcomingVacancyUseCase = new DeleteUpcomingVacancy(
        vacancyRepository, 
        userRepositoryImpl,  
        interviewRepositoryImpl, 
        selectorRepositoryImpl, 
        interviewProcessRepositoryImpl, 
        interviewEmailService, 
        activityLogService,
        notificationsService
    );
    const assignApplicationsToSelectorsUseCase = new AssignApplicationsToSelectors(
        vacancyRepository, 
        userRepositoryImpl, 
        activityLogService,
        notificationsService
    );
    const autoAssignSelectorsUseCase = new AutoAssignSelectors(
        vacancyRepository,
        userRepositoryImpl,
        applicationDistributionService,
        activityLogService,
        notificationsService
    );
    const updateCareerPageVacancyUseCase = new UpdateCareerPageVacancy(
        vacancyRepository,
        activityLogService,
        notificationsService
    );

    const logger = winston.createLogger({
        level: 'info',
        format: winston.format.json(),
        transports: [
            new winston.transports.Console(),
            new winston.transports.File({ filename: 'vacancy-scheduler.log' })
        ]
    });

    const vacancySchedulerService = new VacancySchedulerService(logger, vacancyRepository, userRepositoryImpl);

    vacancyRouter.get('/cards', async (req: Request, res: Response) => {
        try {
        const useCase = new GetAllVacancyCardsUseCase(vacancyRepository);
        const vacancyCards = await useCase.execute();
        
        res.status(200).json({
            success: true,
            message: successCodes.SUCCESSFULLY_DATA_RETRIVED,
            data: vacancyCards
        });
        } catch (error) {
            console.error("Error fetching vacancy cards:", error);
            res.status(500).json({
                success: false,
                message: successCodes.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    vacancyRouter.get('/:id', async (req: Request, res: Response) => {
        try {
            const vacancyId = parseInt(req.params.id);
            const useCase = new GetVacancyByIdUseCase(vacancyRepository);
            const vacancyDetails = await useCase.execute(vacancyId);

            if (!vacancyDetails) {
                return res.status(404).json({
                    success: false,
                    message: ErrorMessages.E8
                });
            }

            res.status(200).json({
                success: true,
                message: successCodes.SUCCESSFULLY_DATA_RETRIVED,
                data: vacancyDetails
            });
        } catch (error) {
            console.error("Error fetching vacancy cards:", error);
            res.status(500).json({
                success: false,
                message: successCodes.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    // // Get active vacancies 
    vacancyRouter.get('/candidate/active', async (req: Request, res: Response) => {
        try {
            const useCase1 = new GetActiveVacanciesUseCase(vacancyRepository);
            const activeVacancies = await useCase1.execute();

            res.status(200).json({
                success: true,
                message: successCodes.SUCCESSFULLY_DATA_RETRIVED,
                data: activeVacancies
            });
        } catch (error) {
            console.error("Error fetching active vacancies:", error);
            res.status(500).json({
                success: false,
                message: successCodes.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    // // Get active vacancies 
    vacancyRouter.get('/candidate/all', async (req: Request, res: Response) => {
        try {
            const useCase1 = new GetAllVacanciesUseCase(vacancyRepository);
            const activeVacancies = await useCase1.execute();

            res.status(200).json({
                success: true,
                message: successCodes.SUCCESSFULLY_DATA_RETRIVED,
                data: activeVacancies
            });
        } catch (error) {
            console.error("Error fetching all vacancies:", error);
            res.status(500).json({
                success: false,
                message: successCodes.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    vacancyRouter.get('/candidate/active/department/:departmentId', async (req: Request, res: Response) => {
        try {
            const departmentId = parseInt(req.params.departmentId);
            const useCase = new GetActiveVacanciesByDepartmentIdUseCase(vacancyRepository);
            const activeVacancies = await useCase.execute(departmentId);

            res.status(200).json({
                success: true,
                message: successCodes.SUCCESSFULLY_DATA_RETRIVED,
                data: activeVacancies
            });
        } catch (error) {
            console.error("Error fetching active vacancies by department:", error);
            res.status(500).json({
                success: false,
                message: successCodes.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    vacancyRouter.get('/department/:departmentId', async (req: Request, res: Response) => {
        try {
            const departmentId = parseInt(req.params.departmentId);
            const vacancies = await new GetVacancyByDepartmentIdUseCase(vacancyRepository).execute(departmentId);
            res.status(200).json({
                success: true,
                message: successCodes.SUCCESSFULLY_DATA_RETRIVED,
                data: vacancies
            });
        } catch (error) {
            console.error("Error fetching vacancy cards by department:", error);
            res.status(500).json({
                success: false,
                message: successCodes.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    vacancyRouter.post("/create", validationMiddleware(createVacancyValidation), async (req: Request, res: Response) => {
        try {
            const vacancies = await createVacancyUseCase.execute(req.body);
            res.status(200).json({
                success: true,
                message: successCodes.SUCCESSFULLY_DATA_ADDED,
                data: vacancies
            });
        } catch (error) {
            console.error("Error creating vacancy:", error);
            res.status(500).json({
                success: false,
                message: error instanceof Error ? error.message : "Unknown error"
            });
            }
    });

    vacancyRouter.put('/update', validationMiddleware(updateVacancyValidation), async (req: Request, res: Response) => {
        try {
            const vacancy = await updateVacancyUseCase.execute(req.body);
            res.status(200).json({
                success: true,
                message: "Successfully updated vacancy",
                data: vacancy
            });
        } catch (error) {
            console.error("Error updating vacancy:", error);
            res.status(500).json({
                success: false,
                message: successCodes.FAILD_TO_UPDATE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    vacancyRouter.put('/remove', async (req: Request, res: Response) => {
        try {
            const vacancy = await removeVacancyUseCase.execute(req.body);
            res.status(200).json({
                success: true,
                message: "Successfully removed vacancy",
                data: vacancy
            });
        } catch (error) {
            console.error("Error removing vacancy:", error);
            res.status(500).json({
                success: false,
                message: successCodes.FAILD_TO_DELETE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    // Delete upcoming vacancies
    vacancyRouter.put('/delete', async (req: Request, res: Response) => {
        try {
            const vacancy = await deleteUpcomingVacancyUseCase.execute(req.body);
            res.status(200).json({
                success: true,
                message: "Successfully deleted upcoming vacancy",
                data: vacancy
            });
        } catch (error) {
            console.error("Error deleting upcoming vacancy:", error);
            res.status(500).json({
                success: false,
                message: successCodes.FAILD_TO_DELETE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    // Assign applications to selectors
    vacancyRouter.post('/assign', async (req: Request, res: Response) => {
        try {
            const vacancy = await assignApplicationsToSelectorsUseCase.execute(req.body);
            res.status(200).json({
                success: true,
                message: "Successfully assigned applications to selectors",
                data: vacancy
            });
        } catch (error) {
            console.error("Error assigning applications to selectors:", error);
            res.status(500).json({
                success: false,
                message: successCodes.FAILD_TO_ASSIGN_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    // Fetch selectors list
    vacancyRouter.get('/selectors/:id', async (req: Request, res: Response) => {
        try {
            const vacancy_id = parseInt(req.params.id);
            const selectors = new GetSelectorsByVacancyIdUseCase(vacancyRepository, userRepositoryImpl);
            const selectorsList = await selectors.execute(vacancy_id);
            res.status(200).json({
                success: true,
                message: successCodes.SUCCESSFULLY_DATA_RETRIVED,
                data: selectorsList
            });
        } catch (error) {
            console.error("Error fetching selectors:", error);
            res.status(500).json({
                success: false,
                message: successCodes.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });
    
    vacancyRouter.get('/applications/:id', async (req: Request, res: Response) => {
        try {
            const vacancyId = parseInt(req.params.id);
            const getApplicationIdsUseCase = new GetApplicationIdsByVacancyIdUseCase(vacancyRepository, applicationRepository);
            const applicationIds = await getApplicationIdsUseCase.execute(vacancyId);
            res.status(200).json({
                success: true,
                message: successCodes.SUCCESSFULLY_DATA_RETRIVED,
                data: applicationIds
            });
        } catch (error) {
            console.error("Error fetching applications:", error);
            res.status(500).json({
                success: false,
                message: successCodes.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    // Admin access to trigger vacancy status update
    vacancyRouter.post('/triggerVacancy', async (req: Request, res: Response) => {  
        try {
            const performedById = parseInt(req.body.performedByUserId);
            console.log("Trigger requested by user ID:", req.body.performedByUserId);
            const vacancyResults = await vacancySchedulerService.manualTrigger(performedById);
            res.status(200).json({
                success: true,
                message: "Vacancy status update triggered",
                data: vacancyResults
            });
        } catch (error) {
            console.error("Error triggering vacancy status update:", error);
            res.status(500).json({
                success: false,
                message: successCodes.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    // Get upcoming vacancies 7 days ahead by default
    vacancyRouter.get('/upcoming/new', async (req: Request, res: Response) => {
        try {
            const daysAhead = parseInt(req.query.days as string) || 7;
            const upcomingVacancies = await vacancySchedulerService.getUpcomingVacancies(daysAhead);
            res.status(200).json({
                success: true,
                message: successCodes.SUCCESSFULLY_DATA_RETRIVED,
                data: upcomingVacancies
            });
        } catch (error) {
            console.error("Error fetching upcoming vacancies:", error);
            res.status(500).json({
                success: false,
                message: successCodes.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    // Auto Assign selectors to applications
    vacancyRouter.post('/auto-assign', async (req: Request, res: Response) => {
        try {
            const vacancyData = req.body;
            const vacancies = await autoAssignSelectorsUseCase.execute(vacancyData);
            res.status(200).json({
                success: true,
                message: "Successfully auto-assigned selectors to applications",
                data: vacancies
            });
        }
        catch (error) {
            console.error("Error auto-assigning selectors to applications:", error);
            res.status(500).json({  
                success: false,
                message: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });

    // Update Career Page Vacancy details
    vacancyRouter.put('/career-page/update', validationMiddleware(updateCareerPageDetailsValidation), async (req: Request, res: Response) => {
        try {
            const vacancy = await updateCareerPageVacancyUseCase.execute(req.body);
            res.status(200).json({
                success: true,
                message: successCodes.SUCCESSFULLY_DATA_UPDATED,
                data: vacancy
            });
        } catch (error) {
            console.error("Error updating vacancy:", error);
            res.status(500).json({
                success: false,
                message: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    return vacancyRouter;
}