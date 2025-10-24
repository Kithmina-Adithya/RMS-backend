import express from "express";
import { Request, Response } from "express";
import { createCandidateValidation, extractCandidateApplicationsValidation } from "../../validations/Candidate";
import { validationMiddleware } from "../middlewares/validation.middleware";
import { ErrorHttpStatusCode } from "../../config/error.http.status.codes";
import { SuccessHttpStatusCode } from "../../config/success.http.status.codes";
import { CreateCandidate } from "../../domain/use-cases/candidate_use_case/create-candidate";
import { AppDataSource } from "../../infrastructure/connection/datasource";
import { CandidateEntity } from "../../infrastructure/entities/candidates-entity";
import { CandidateDataSourceImpl } from "../../data/data-sources/postgresql/candidate-data-source";
import { create } from "domain";
import { ActivityLogService } from "../../domain/services/Activity_Logs/activity-log-service";
import { ActivityLogRepositoryImpl } from "../../domain/repositories/activity-log-repository";
import { ActivityLogDataSourceImpl } from "../../data/data-sources/postgresql/activity-log-data-source";
import { ActivityLogEntity } from "../../infrastructure/entities/activity-log-entity";
import successCodes from "../../config/success.codes";
import { InterviewProcessEntity } from "../../infrastructure/entities/interview-process-entity";
import { UserRepositoryImpl } from "../../domain/repositories/user-repository";
import { PostgreSQLUserDataSource } from "../../data/data-sources/postgresql/user-data-source";
import { UserEntity } from "../../infrastructure/entities/user-entity";
import { GetCandidateAllImpl } from "../../domain/use-cases/candidate_use_case/get-candidate-all";
import { SelectorRepositoryImpl } from "../../data/data-sources/postgresql/selector-data-source";
import { InterviewRepositoryImpl } from "../../data/data-sources/postgresql/interview-data-source";

export default function CandidateRouter() {
    const CandidateRouter = express.Router();

    const activityLogRepository = AppDataSource.getRepository(ActivityLogEntity);
    const activityLogDataSource = new ActivityLogDataSourceImpl(activityLogRepository);
    const activityLogRepositoryImpl = new ActivityLogRepositoryImpl(activityLogDataSource);
    const activityLogService = new ActivityLogService(activityLogRepositoryImpl);

    const candidateRepository = AppDataSource.getRepository(CandidateEntity);
    const interviewProcessRepository = AppDataSource.getRepository(InterviewProcessEntity);
    const CandidateDataSource = new CandidateDataSourceImpl(candidateRepository, interviewProcessRepository);

    // User injection
    const userRepository = AppDataSource.getRepository(UserEntity);
    const userDataSource = new PostgreSQLUserDataSource(userRepository);
    const userRepositoryImpl = new UserRepositoryImpl(userDataSource);

    // Selector injection
    const selectorRepositoryImpl = new SelectorRepositoryImpl();

    // Interview Injection
    const interviewerRepositoryImpl = new InterviewRepositoryImpl();

    const createCandidateUseCase = new CreateCandidate(CandidateDataSource, activityLogService);
    const getCandidateAllImpl = new GetCandidateAllImpl(CandidateDataSource, userRepositoryImpl, selectorRepositoryImpl, interviewerRepositoryImpl);

    CandidateRouter.post(
        "/",
        validationMiddleware(createCandidateValidation),
        async (req: Request, res: Response) => {
            try {
                const candidate = await createCandidateUseCase.execute(req.body);

                res.status(SuccessHttpStatusCode.CREATED).json({
                    data: candidate,
                    message: "Candidate created successfully",
                    success: true,
                });
            } catch (error) {
                res.status(ErrorHttpStatusCode.BAD_REQUEST).json({
                    message: (error as Error).message,
                    success: false,
                });
            }
    });

    // Get the interview process details for a vacancy
    CandidateRouter.get('/interview-process/:vacancy_id', async (req: Request, res: Response) => {
        const vacancy_id = parseInt(req.params.vacancy_id);
        try {
            const interviewProcess = await CandidateDataSource.getInterviewProcess(vacancy_id);
            res.status(SuccessHttpStatusCode.OK).json({
                success: true,
                data: interviewProcess,
            });
        } catch (error) {
            console.error('Error fetching interview process:', error);
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: successCodes.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    // The main API for getting the candidate details
    CandidateRouter.get('/all', async (req: Request, res: Response) => {
        try {
            const vacancy_id = parseInt(req.body.vacancy_id);
            const userId = parseInt(req.body.userId);
            const candidateAll = await getCandidateAllImpl.execute(vacancy_id, userId);
            res.status(SuccessHttpStatusCode.OK).json({
                success: true,
                data: candidateAll,
            });
        } catch (error) {
            console.error('Error fetching interview process:', error);
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: successCodes.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    return CandidateRouter;
}