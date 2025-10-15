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
import { jobProfilePDF, candidateCVs } from "../../infrastructure/services/multer_PDF";
import { CleanupService, CVExtractionService } from "../../domain/use-cases/AI_use_case/extract_cv_pdf";
import successCodes from "../../config/success.codes";
import { InterviewProcessEntity } from "../../infrastructure/entities/interview-process-entity";

export default function CandidateRouter() {
    const CandidateRouter = express.Router();

    const activityLogRepository = AppDataSource.getRepository(ActivityLogEntity);
    const activityLogDataSource = new ActivityLogDataSourceImpl(activityLogRepository);
    const activityLogRepositoryImpl = new ActivityLogRepositoryImpl(activityLogDataSource);
    const activityLogService = new ActivityLogService(activityLogRepositoryImpl);

    const candidateRepository = AppDataSource.getRepository(CandidateEntity);
    const interviewProcessRepository = AppDataSource.getRepository(InterviewProcessEntity);
    const CandidateDataSource = new CandidateDataSourceImpl(candidateRepository, interviewProcessRepository);

    const createCandidateUseCase = new CreateCandidate(CandidateDataSource, activityLogService);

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

    return CandidateRouter;
}