import express, { Request, Response } from 'express';
import successCodes from "../../config/success.codes";
import { GetAllVacancyCardsUseCase, GetApplicationIdsByVacancyIdUseCase, GetSelectorsByVacancyIdUseCase, GetVacancyByIdUseCase } from '../../domain/use-cases/vacancy_use_cases/get-all-vacancy-details';
import { VacancyRepositoryImpl } from '../../data/data-sources/postgresql/vacancy-data-source';
import { validationMiddleware } from '../middlewares/validation.middleware';
import { createVacancyValidation, updateVacancyValidation } from '../../validations/Vacancy';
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

    const createVacancyUseCase = new CreateVacancy(vacancyRepository, userRepositoryImpl, jobProfileRepository, activityLogService);
    const updateVacancyUseCase = new UpdateVacancy(vacancyRepository, userRepositoryImpl, jobProfileRepository, activityLogService);
    const removeVacancyUseCase = new RemoveVacancy(vacancyRepository, userRepositoryImpl, interviewRepositoryImpl, interviewEmailService, activityLogService);
    const assignApplicationsToSelectorsUseCase = new AssignApplicationsToSelectors(vacancyRepository, userRepositoryImpl, activityLogService);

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
                message: successCodes.FAILD_TO_CREATE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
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

    return vacancyRouter;
}