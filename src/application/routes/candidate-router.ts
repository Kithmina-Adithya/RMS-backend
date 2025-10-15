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

export default function CandidateRouter() {
    const CandidateRouter = express.Router();

    const activityLogRepository = AppDataSource.getRepository(ActivityLogEntity);
    const activityLogDataSource = new ActivityLogDataSourceImpl(activityLogRepository);
    const activityLogRepositoryImpl = new ActivityLogRepositoryImpl(activityLogDataSource);
    const activityLogService = new ActivityLogService(activityLogRepositoryImpl);

    const candidateRepository = AppDataSource.getRepository(CandidateEntity);
    const CandidateDataSource = new CandidateDataSourceImpl(candidateRepository);
    const createCandidateUseCase = new CreateCandidate(CandidateDataSource, activityLogService);

    const CVExtraction = new CVExtractionService();
    const cleanupFiles = new CleanupService();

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

    // Send the candidate applications for extraction
    CandidateRouter.post(
        '/extract',
        candidateCVs.array('cvs', 20), 
        async (req: Request, res: Response) => {
            const uploadedFiles = req.files as Express.Multer.File[];
            
            try {
                // Validate request body
                console.log('Request Body:', req.body);
                const { error, value } = extractCandidateApplicationsValidation.validate(req.body);
                
                if (error) {
                    // Clean up uploaded files if validation fails
                    if (uploadedFiles && uploadedFiles.length > 0) {
                        cleanupFiles.cleanupFiles(uploadedFiles);
                    }
                    return res.status(ErrorHttpStatusCode.BAD_REQUEST).json({
                        message: error.details[0].message,
                        success: false,
                    });
                }

                // Check if files were uploaded
                if (!uploadedFiles || uploadedFiles.length === 0) {
                    return res.status(ErrorHttpStatusCode.BAD_REQUEST).json({
                        message: 'No CV files uploaded. Please upload at least one CV file.',
                        success: false,
                    });
                }

                // TODO: upload the application in the cloud storage

                const { job_profile_id, performedByUserId } = value;

                // Log activity
                await activityLogService.logActivity(
                    performedByUserId,
                    'EXTRACT_APPLICATIONS',
                    `Extracting ${uploadedFiles.length} CV(s) for job profile ${job_profile_id}`
                );

                // Send files to AI service for extraction
                const extractionResult = await CVExtraction.execute(job_profile_id, uploadedFiles);

                // TODO: After extraction save them in the cloud storage
                // Clean up uploaded files after successful extraction
                cleanupFiles.cleanupFiles(uploadedFiles);

                res.status(SuccessHttpStatusCode.OK).json({
                    data: extractionResult,
                    message: `Successfully extracted ${uploadedFiles.length} candidate application(s)`,
                    success: true,
                });

            } catch (error) {
                // Clean up uploaded files on error
                if (uploadedFiles && uploadedFiles.length > 0) {
                    cleanupFiles.cleanupFiles(uploadedFiles);
                }

                res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                    message: (error as Error).message,
                    success: false,
                });
            }
        }
    );


    return CandidateRouter;
}