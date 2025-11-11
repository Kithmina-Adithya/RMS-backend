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
import { UserRepositoryImpl } from "../../domain/repositories/user-repository";
import { PostgreSQLUserDataSource } from "../../data/data-sources/postgresql/user-data-source";
import { UserEntity } from "../../infrastructure/entities/user-entity";
import { ApplicationRepositoryImpl } from "../../data/data-sources/postgresql/application-data-source";
import { JobProfileRepositoryImpl } from "../../data/data-sources/postgresql/job-profile-data-source";
import { InterviewProcessEntity } from "../../infrastructure/entities/interview-process-entity";
import { InterviewEntity } from "../../infrastructure/entities/interview-entity";
import { ApplicationEntity } from "../../infrastructure/entities/application-entity";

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

    const createApplicationUseCase = new CreateApplicationImpl(
        applicationRepository,
        jobProfileRepository,
        userRepositoryImpl,
        activityLogService,
        CandidateDataSource
    );

    applicationRouter.post(
        '/save', 
        candidateCVs.array('cvs', 20), 
        validationMiddleware(saveApplicationValidation), 
        async (req: Request, res: Response) => {
        try {
            const uploadedFiles = req.files as Express.Multer.File[];
            console.log('Uploaded Files:', uploadedFiles);
            if (!uploadedFiles || uploadedFiles.length === 0) {
                return res.status(ErrorHttpStatusCode.BAD_REQUEST).json({
                    message: 'No CV files uploaded. Please upload at least one CV file.',
                    success: false,
                });
            }

            const applicationData = await createApplicationUseCase.execute(req.body, uploadedFiles);

            console.log('Application Data:', applicationData);
            // Clean up uploaded files after successful extraction
            cleanupFiles.cleanupFiles(uploadedFiles);

            res.status(SuccessHttpStatusCode.OK).json({
                data: applicationData,
                message: 'Application saved successfully',
                success: true,
            });
        } catch (error) {
            console.error('Error saving application:', error);
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                message: 'An error occurred while saving the application.',
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error occurred.'
            });
        }
    });

    // Send the candidate applications for extraction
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

                const { job_profile_id } = value;

                // Send files to AI service for extraction
                const extractionResult = await CVExtraction.execute(job_profile_id, uploadedFiles);

                // TODO: After extraction save them in the cloud storage
                // Clean up uploaded files after successful extraction
                cleanupFiles.cleanupFiles(uploadedFiles);

                res.status(SuccessHttpStatusCode.OK).json({
                    data: extractionResult,
                    message: `Successfully extracted ${uploadedFiles.length} candidate application(s)`,
                    success: true
                });

            } catch (error) {
                // Clean up uploaded files on error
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