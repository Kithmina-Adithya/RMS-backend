import { validationMiddleware } from "../middlewares/validation.middleware";
import express, { Request, Response } from 'express';
import successCodes from "../../config/success.codes";
import { ErrorHttpStatusCode } from "../../config/error.http.status.codes";
import { saveApplicationValidation } from "../../validations/application";
import { candidateCVs } from "../../infrastructure/services/multer_PDF";
import { extractCandidateApplicationsValidation } from "../../validations/Candidate";
import { CleanupService, CVExtractionService } from "../../domain/use-cases/AI_use_case/extract_cv_pdf";
import { CreateCandidate } from "../../domain/use-cases/candidate_use_case/create-candidate";
import { CandidateDataSourceImpl } from "../../data/data-sources/postgresql/candidate-data-source";
import { CandidateEntity } from "../../infrastructure/entities/candidates-entity";
import { AppDataSource } from "../../infrastructure/connection/datasource";
import { ActivityLogService } from "../../domain/services/Activity_Logs/activity-log-service";
import { ActivityLogRepositoryImpl } from "../../domain/repositories/activity-log-repository";
import { ActivityLogDataSourceImpl } from "../../data/data-sources/postgresql/activity-log-data-source";
import { ActivityLogEntity } from "../../infrastructure/entities/activity-log-entity";
import { SuccessHttpStatusCode } from "../../config/success.http.status.codes";
import { CreateApplicationImpl } from "../../domain/use-cases/application_use_cases/create-application";
import { SaveApplicationWithExtractedDataUseCase } from "../../domain/use-cases/application_use_cases/save-application-with-extracted-data";
import { UserRepositoryImpl } from "../../domain/repositories/user-repository";
import { PostgreSQLUserDataSource } from "../../data/data-sources/postgresql/user-data-source";
import { UserEntity } from "../../infrastructure/entities/user-entity";
import { ApplicationRepositoryImpl } from "../../data/data-sources/postgresql/application-data-source";
import { JobProfileRepositoryImpl } from "../../data/data-sources/postgresql/job-profile-data-source";
import { InterviewProcessEntity } from "../../infrastructure/entities/interview-process-entity";
import { InterviewEntity } from "../../infrastructure/entities/interview-entity";
import { ApplicationEntity } from "../../infrastructure/entities/application-entity";
import { AIScoringServiceImpl } from "../../domain/use-cases/AI_use_case/ai_score_candidate";

export default function ApplicationRouter() {
    const applicationRouter = express.Router();

    const activityLogRepository = AppDataSource.getRepository(ActivityLogEntity);
    const activityLogDataSource = new ActivityLogDataSourceImpl(activityLogRepository);
    const activityLogRepositoryImpl = new ActivityLogRepositoryImpl(activityLogDataSource);
    const activityLogService = new ActivityLogService(activityLogRepositoryImpl);

    const candidateRepository = AppDataSource.getRepository(CandidateEntity);
    const interviewProcessRepository = AppDataSource.getRepository(InterviewProcessEntity);
    const interviewRepository = AppDataSource.getRepository(InterviewEntity);
    const applicationEntityRepository = AppDataSource.getRepository(ApplicationEntity);
    const CandidateDataSource = new CandidateDataSourceImpl(candidateRepository, interviewProcessRepository, interviewRepository, applicationEntityRepository);

    // User injection
    const userRepository = AppDataSource.getRepository(UserEntity);
    const userDataSource = new PostgreSQLUserDataSource(userRepository);
    const userRepositoryImpl = new UserRepositoryImpl(userDataSource);

    const CVExtraction = new CVExtractionService();
    const cleanupFiles = new CleanupService();

    const applicationRepository = new ApplicationRepositoryImpl();

    const jobProfileRepository = new JobProfileRepositoryImpl();

    const AI_BASE_URL = process.env.AI_BASE_URL || 'http://localhost:8001';
    const AIScoringService = new AIScoringServiceImpl(AI_BASE_URL, jobProfileRepository); 

    const saveApplicationWithExtractedDataUseCase = new SaveApplicationWithExtractedDataUseCase(
        applicationRepository,
        jobProfileRepository,
        userRepositoryImpl,
        activityLogService,
        CandidateDataSource,
        AIScoringService
    );

    applicationRouter.post(
        '/save',
        validationMiddleware(saveApplicationValidation),
        async (req: Request, res: Response) => {
            try {
                console.log('Received application save request:', {
                    name: req.body.name,
                    email: req.body.email,
                    job_profile_id: req.body.job_profile_id,
                    has_extracted_data: !!req.body.extractedData
                });

                // Use the new use case that handles extracted data
                const result = await saveApplicationWithExtractedDataUseCase.execute(req.body);

                res.status(SuccessHttpStatusCode.CREATED).json({
                    data: result,
                    message: 'Application created successfully. AI scoring is in progress.',
                    success: true
                });

            } catch (error: any) {
                console.error('Error saving application:', error);
                res.status(error.statusCode || ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                    message: error.message || 'Failed to save application',
                    success: false,
                    error: error instanceof Error ? error.message : 'Unknown error occurred'
                });
            }
    });

    applicationRouter.post(
        '/extract',
        candidateCVs.array('cvs', 20), 
        async (req: Request, res: Response) => {
            const uploadedFiles = req.files as Express.Multer.File[];
            
            try {
                // Validate request body
                console.log('Request Body:', req.body);
                const { error, value } = extractCandidateApplicationsValidation.validate(req.body);
                
                if (error) {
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

                console.log(`Received ${uploadedFiles.length} CV file(s) for extraction`);

                const { job_profile_id } = value;

                // Send files to AI service for extraction
                const extractionResult = await CVExtraction.execute(job_profile_id, uploadedFiles);

                // // Clean up uploaded files after successful extraction
                // cleanupFiles.cleanupFiles(uploadedFiles);

                // NEW: Return storage keys along with extraction results
                res.status(SuccessHttpStatusCode.OK).json({
                    data: {
                        extractions: extractionResult
                    },
                    message: `Successfully extracted ${uploadedFiles.length} candidate application(s)`,
                    success: true
                });

            } catch (error) {
                // Clean up uploaded files and storage on error
                if (uploadedFiles && uploadedFiles.length > 0) {
                    cleanupFiles.cleanupFiles(uploadedFiles);
                }
                console.error('Error extracting candidate applications:', error);
                res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                    message: (error as Error).message,
                    success: false,
                    error: error instanceof Error ? error.message : 'Unknown error occurred during CV extraction.'
                });
            }
        }
    );

  return applicationRouter;
}