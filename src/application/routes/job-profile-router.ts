import express, { Request, Response } from 'express';
import { JobProfileRepositoryImpl } from '../../data/data-sources/postgresql/job-profile-data-source';
import {
    GetAllJobProfilesUseCase,
    GetJobProfileByIdUseCase,
    GetJobProfilesByDepartmentUseCase,
    GetJobProfilesForCardViewUseCase,
    GetNonVacancyJobProfilesUseCase,
} from '../../domain/use-cases/job_profile_use_case/get-all-job-profile';
import { validationMiddleware } from '../middlewares/validation.middleware';
import { createJobProfileValidation, updateJobProfileValidation, updatePendingJobProfileValidation } from '../../validations/JobProfiles';
import { CreateJobProfile } from '../../domain/use-cases/job_profile_use_case/create-job-profile';
import { ActivityLogService } from '../../domain/services/Activity_Logs/activity-log-service';
import { ActivityLogRepositoryImpl } from '../../domain/repositories/activity-log-repository';
import { ActivityLogDataSourceImpl } from '../../data/data-sources/postgresql/activity-log-data-source';
import { AppDataSource } from '../../infrastructure/connection/datasource';
import { ActivityLogEntity } from '../../infrastructure/entities/activity-log-entity';
import { DepartmentRepositoryImpl } from '../../domain/repositories/department-repository';
import { DepartmentDataSourceImpl } from '../../data/data-sources/postgresql/department-data-source';
import { DepartmentEntity } from '../../infrastructure/entities/department-entity';
import { UserEntity } from '../../infrastructure/entities/user-entity';
import { PostgreSQLUserDataSource } from '../../data/data-sources/postgresql/user-data-source';
import { UserRepositoryImpl } from '../../domain/repositories/user-repository';
import successCodes from '../../config/success.codes';

// AI modal Imports
import { ExtractJPPDF } from '../../domain/use-cases/AI_use_case/extract_jp_pdf';
import { jobProfilePDF } from '../../infrastructure/services/multer_PDF';
import { FeatureRepositoryImpl } from '../../domain/repositories/feature-repository';
import { FeatureDataSourceImpl } from '../../data/data-sources/postgresql/feature-data-source';
import { UpdateJobProfile } from '../../domain/use-cases/job_profile_use_case/update-job-profile';
import { ToggleJobProfile } from '../../domain/use-cases/job_profile_use_case/toggle-job-profile';
import { ApproveJobProfile } from '../../domain/use-cases/job_profile_use_case/approve-job-profile';
import { DeleteJobProfile } from '../../domain/use-cases/job_profile_use_case/delete-job-profile';
import { updatePendingJobProfile } from '../../domain/use-cases/job_profile_use_case/update-pending-job-profile';
import { RejectJobProfile } from '../../domain/use-cases/job_profile_use_case/reject-job-profile';
import { ErrorMessages } from '../../config/error.messages';
import { checkFeatureAccess } from '../middlewares/feature-middleware';
import { FEATURE_IDS } from '../../domain/constants/Features';
import { VacancyRepositoryImpl } from '../../data/data-sources/postgresql/vacancy-data-source';

export default function JobProfileRouter() {
    const jobProfileRouter = express.Router();
    const jobProfileRepository = new JobProfileRepositoryImpl();

    // Activity Log setup
    const activityLogRepository = AppDataSource.getRepository(ActivityLogEntity);
    const activityLogDataSource = new ActivityLogDataSourceImpl(activityLogRepository);
    const activityLogRepositoryImpl = new ActivityLogRepositoryImpl(activityLogDataSource);
    const activityLogService = new ActivityLogService(activityLogRepositoryImpl);

    // Dependency Injection
    const deptRepository = AppDataSource.getRepository(DepartmentEntity);
    const deptDataSource = new DepartmentDataSourceImpl(deptRepository);
    const deptRepositoryImpl = new DepartmentRepositoryImpl(deptDataSource);

    // Initialize feature dependencies
    const featureDataSource = new FeatureDataSourceImpl();
    const featureRepositoryImpl = new FeatureRepositoryImpl(featureDataSource);

    // User injection
    const userRepository = AppDataSource.getRepository(UserEntity);
    const userDataSource = new PostgreSQLUserDataSource(userRepository);
    const userRepositoryImpl = new UserRepositoryImpl(userDataSource);

    // Vacancy injection
    const vacancyRepository = new VacancyRepositoryImpl();

    const createJobProfileUseCase = new CreateJobProfile(jobProfileRepository, deptRepositoryImpl, userRepositoryImpl, featureRepositoryImpl, activityLogService);
    const updateJobProfileUseCase = new UpdateJobProfile(jobProfileRepository, userRepositoryImpl, activityLogService);
    const toggleJobProfileUseCase = new ToggleJobProfile(jobProfileRepository, userRepositoryImpl, activityLogService, vacancyRepository);
    const approveJobProfileUseCase = new ApproveJobProfile(jobProfileRepository, userRepositoryImpl, featureRepositoryImpl, activityLogService);
    const rejectJobProfileUseCase = new RejectJobProfile(jobProfileRepository, userRepositoryImpl, featureRepositoryImpl, activityLogService);
    const deleteJobProfileUseCase = new DeleteJobProfile(jobProfileRepository, userRepositoryImpl, featureRepositoryImpl, activityLogService);
    const jobProfilePdfService = new ExtractJPPDF();
    const updatePendingJobProfileUseCase = new updatePendingJobProfile(jobProfileRepository, deptRepositoryImpl, userRepositoryImpl, featureRepositoryImpl, activityLogService);

    jobProfileRouter.get('/', async (req: Request, res: Response) => {
        try {
        const useCase = new GetAllJobProfilesUseCase(jobProfileRepository);
        const jobProfiles = await useCase.execute();
        
        res.status(200).json({
            success: true,
            message: successCodes.SUCCESSFULLY_DATA_RETRIVED,
            data: jobProfiles
        });
    } catch (error) {
        console.error("Error fetching job profiles:", error);
        res.status(500).json({
            success: false,
            message: successCodes.FAILD_TO_RETRIVE_DATA,
            error: error instanceof Error ? error.message : "Unknown error"
        });
    }
    });

    jobProfileRouter.get('/vacancy', async (req: Request, res: Response) => {
        try {
        const useCase = new GetNonVacancyJobProfilesUseCase(jobProfileRepository);
        const jobProfiles = await useCase.execute();
        
        res.status(200).json({
            success: true,
            message: successCodes.SUCCESSFULLY_DATA_RETRIVED,
            data: jobProfiles
        });
    } catch (error) {
        console.error("Error fetching job profiles:", error);
        res.status(500).json({
            success: false,
            message: successCodes.FAILD_TO_RETRIVE_DATA,
            error: error instanceof Error ? error.message : "Unknown error"
        });
    }
    });

    jobProfileRouter.get('/cards', async (req: Request, res: Response) => {
        try {
            const useCase = new GetJobProfilesForCardViewUseCase(jobProfileRepository);
            const jobProfiles = await useCase.execute();

            res.status(200).json({
                success: true,
                message: successCodes.SUCCESSFULLY_DATA_RETRIVED,
                data: jobProfiles
            });
        } catch (error) {
            console.error("Error fetching job profile cards:", error);
            res.status(500).json({
                success: false,
                message: successCodes.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    // Get job profile by ID
    jobProfileRouter.get(
        "/:id", 
        checkFeatureAccess(FEATURE_IDS.JOB_PROFILE_VIEW),
        async (req: Request, res: Response) => {
        try {
            const jobProfileId = parseInt(req.params.id);
            const useCase = new GetJobProfileByIdUseCase(jobProfileRepository, deptRepositoryImpl);
            const jobProfile = await useCase.execute(jobProfileId);
            
            if (!jobProfile) {
            return res.status(404).json({
                success: false,
                message: ErrorMessages.E8
            });
            }

            res.status(200).json({
                success: true,
                message: successCodes.SUCCESSFULLY_DATA_RETRIVED,
                data: jobProfile
            });
        } catch (error) {
            console.error("Error fetching job profile:", error);
            res.status(500).json({
                success: false,
                message: successCodes.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    // Get job profiles by department
    jobProfileRouter.get("/department/:department_id", async (req: Request, res: Response) => {
    try {
        const department_id = parseInt(req.params.department_id);
        const useCase = new GetJobProfilesByDepartmentUseCase(jobProfileRepository);
        const jobProfiles = await useCase.execute(department_id);

        res.status(200).json({
            success: true,
            message: successCodes.SUCCESSFULLY_DATA_RETRIVED,
            data: jobProfiles
        });
    } catch (error) {
        console.error("Error fetching job profiles by department:", error);
        res.status(500).json({
            success: false,
            message: successCodes.FAILD_TO_RETRIVE_DATA,
            error: error instanceof Error ? error.message : "Unknown error"
        });
    }
    });

    jobProfileRouter.post("/create", validationMiddleware(createJobProfileValidation), async (req: Request, res: Response) => {
        try {
            const jobProfile = await createJobProfileUseCase.execute(req.body);
            res.status(200).json({
                success: true,
                message: successCodes.SUCCESSFULLY_DATA_RETRIVED,
                data: jobProfile
            });
        } catch (error) {
            console.error("Error creating job profile:", error);
            res.status(500).json({
                success: false,
                message: successCodes.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    jobProfileRouter.post("/create/PDF", 
        jobProfilePDF.single('job_profile_pdf'),
        async (req: Request, res: Response) => {
            try {
                // Check if file was uploaded
                if (!req.file) {
                    return res.status(400).json({
                        success: false,
                        message: "PDF file is required"
                    });
                }

                // Extract job profile data using AI model
                const jobProfile = await jobProfilePdfService.execute(req.file, req.body);
                // const jobProfile = await createJobProfileUseCase.execute(jobProfileData);

                res.status(201).json({
                    success: true,
                    message: "Job profile created successfully",
                    data: {
                        jobProfile,
                        extractedSections: Object.keys(jobProfile).filter(key => 
                            Array.isArray(jobProfile[key as keyof typeof jobProfile]) && 
                            (jobProfile[key as keyof typeof jobProfile] as string[]).length > 0
                        )
                    }
                });
            } catch (error) {
                // Determine appropriate status code based on error type
                let statusCode = 500;
                let errorMessage = "Failed to create job profile";

                if (error instanceof Error) {
                    errorMessage = error.message;
                    
                    // Set specific status codes for different error types
                    if (error.message.includes('Invalid file type') || 
                        error.message.includes('PDF file is required')) {
                        statusCode = 400; // Bad Request
                    } else if (error.message.includes('Unable to connect') || 
                            error.message.includes('AI service is running')) {
                        statusCode = 503; // Service Unavailable
                    } else if (error.message.includes('timed out')) {
                        statusCode = 408; // Request Timeout
                    } else if (error.message.includes('AI model server error')) {
                        statusCode = 502; // Bad Gateway
                    }
                }

                res.status(statusCode).json({
                    success: false,
                    message: errorMessage,
                    error: error instanceof Error ? error.message : "Unknown error occurred"
                });
            }
        }
    );

    jobProfileRouter.put("/update", validationMiddleware(updateJobProfileValidation), async (req: Request, res: Response) => {
        try {
            const jobProfile = await updateJobProfileUseCase.execute(req.body);
            res.status(200).json({
                success: true,
                message: "Successfully updated job profile",
                data: jobProfile
            });
        } catch (error) {
            console.error("Error creating job profile:", error);
            res.status(500).json({
                success: false,
                message: successCodes.FAILD_TO_UPDATE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    // Update pending job profile    
    jobProfileRouter.put("/pending/:id", validationMiddleware(updatePendingJobProfileValidation), async (req: Request, res: Response) => {
        try {
            const jobProfile = await updatePendingJobProfileUseCase.execute(req.body);
            res.status(200).json({
                success: true,
                message: "Successfully updated job profile",
                data: jobProfile
            });
        } catch (error) {
            console.error("Error creating job profile:", error);
            res.status(500).json({
                success: false,
                message: successCodes.FAILD_TO_UPDATE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    // Deactivate job profile
    jobProfileRouter.put("/deactivate/:id", async (req: Request, res: Response) => {
        try {
            const status = process.env.INACTIVE_STATUS || 'Inactive';
            const jobProfile = await toggleJobProfileUseCase.execute(req.body, status);
            res.status(200).json({
                success: true,
                message: 'Successfully deactivated job profile',
                data: jobProfile
            });
        } catch (error) {
            console.error("Error deactivating job profile:", error);
            res.status(500).json({
                success: false,
                message: successCodes.FAILD_TO_UPDATE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    // Activate job profile
    jobProfileRouter.put("/activate/:id", async (req: Request, res: Response) => {
        try {
            const status = process.env.ACTIVE_STATUS || 'Active';
            const jobProfile = await toggleJobProfileUseCase.execute(req.body, status);
            res.status(200).json({
                success: true,
                message: 'Successfully activated job profile',
                data: jobProfile
            });
        } catch (error) {
            console.error("Error activating job profile:", error);
            res.status(500).json({
                success: false,
                message: successCodes.FAILD_TO_UPDATE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    // Approve job profile
    jobProfileRouter.put("/approve/:id", async (req: Request, res: Response) => {
        try {
            const jobProfile = await approveJobProfileUseCase.execute(req.body);
            res.status(200).json({
                success: true,
                message: 'Successfully approved job profile',
                data: jobProfile
            });
        } catch (error) {
            console.error("Error approving job profile:", error);
            res.status(500).json({
                success: false,
                message: successCodes.FAILD_TO_UPDATE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    
    // Reject job profile
    jobProfileRouter.put("/reject/:id", async (req: Request, res: Response) => {
        try {
            const jobProfile = await rejectJobProfileUseCase.execute(req.body);
            res.status(200).json({
                success: true,
                message: 'Successfully rejected job profile',
                data: jobProfile
            });
        } catch (error) {
            console.error("Error rejecting job profile:", error);
            res.status(500).json({
                success: false,
                message: successCodes.FAILD_TO_UPDATE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    // Delete pending job profile
    jobProfileRouter.put("/delete/:id", async (req: Request, res: Response) => {
        try {
            const jobProfile = await deleteJobProfileUseCase.execute(req.body);
            res.status(200).json({
                success: true,
                message: 'Successfully deleted job profile',
                data: jobProfile
            });
        } catch (error) {
            console.error("Error deleting job profile:", error);
            res.status(500).json({
                success: false,
                message: successCodes.FAILD_TO_DELETE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

    return jobProfileRouter;
}