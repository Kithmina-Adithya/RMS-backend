import express, { Request, Response } from 'express';
import { JobProfileRepositoryImpl } from '../../data/data-sources/postgresql/job-profile-data-source';
import {
    GetAllJobProfilesUseCase,
    GetJobProfileByIdUseCase,
    GetJobProfilesByDepartmentUseCase,
    GetJobProfilesForCardViewUseCase,
} from '../../domain/use-cases/job_profile_use_case/get-all-job-profile';
import { validationMiddleware } from '../middlewares/validation.middleware';
import { createJobProfileValidation, createJobProfileWithPdfValidation } from '../../validations/JobProfiles';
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
// import { ApproveJobProfile } from '../../domain/use-cases/job_profile_use_case/approve-job-profile';
import successCodes from '../../config/success.codes';
// import { upload_jobProfilePDF } from '../../infrastructure/services/multer_PDF';
// import { ToggleStatusJobProfile } from '../../domain/use-cases/job_profile_use_case/toggle-status-job-profile';
import { JobProfilePdfService } from '../../domain/services/PDF_Uploads/job_profile_pdf_upload';

// AI modal Imports
import { ExtractJPPDF } from '../../domain/use-cases/AI_use_case/extract_jp_pdf';
import { jobProfilePDF } from '../../infrastructure/services/multer_PDF';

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

    // User injection
    const userRepository = AppDataSource.getRepository(UserEntity);
    const userDataSource = new PostgreSQLUserDataSource(userRepository);
    const userRepositoryImpl = new UserRepositoryImpl(userDataSource);

    const createJobProfileUseCase = new CreateJobProfile(jobProfileRepository, deptRepositoryImpl, userRepositoryImpl, activityLogService);
    const jobProfilePdfService = new ExtractJPPDF();
    
    // const approveJobProfileUseCase = new ApproveJobProfile(jobProfileRepository, userRepositoryImpl, activityLogService);
    // const toggleStatusJobProfileUseCase = new ToggleStatusJobProfile(jobProfileRepository, userRepositoryImpl, activityLogService);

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
    jobProfileRouter.get("/:id", async (req: Request, res: Response) => {
    try {
        const jobProfileId = parseInt(req.params.id);
        const useCase = new GetJobProfileByIdUseCase(jobProfileRepository, deptRepositoryImpl);
        const jobProfile = await useCase.execute(jobProfileId);
        
        if (!jobProfile) {
        return res.status(404).json({
            success: false,
            message: successCodes.NOT_FOUND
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

    // Get only approved job profiles
    // jobProfileRouter.get("/approved/list", async (req: Request, res: Response) => {
    // try {
    //     const useCase = new GetApprovedJobProfilesUseCase(jobProfileRepository);
    //     const jobProfiles = await useCase.execute();

    //     res.status(200).json({
    //         success: true,
    //         message: successCodes.SUCCESSFULLY_DATA_RETRIVED,
    //         data: jobProfiles
    //     });
    // } catch (error) {
    //     console.error("Error fetching approved job profiles:", error);
    //     res.status(500).json({
    //         success: false,
    //         message: successCodes.FAILD_TO_RETRIVE_DATA,
    //         error: error instanceof Error ? error.message : "Unknown error"
    //     });
    // }
    // });

    

    jobProfileRouter.post("/", validationMiddleware(createJobProfileValidation), async (req: Request, res: Response) => {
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

    // // API for change the approval status of a job profile
    // jobProfileRouter.patch("/:id/approve", async (req: Request, res: Response) => {
    //     try {
    //         const jobProfileId = parseInt(req.params.id);
    //         const { is_approved, performedByUserId } = req.body;

    //         const updatedJobProfile = await approveJobProfileUseCase.execute({
    //             job_profile_id: jobProfileId,
    //             is_approved,
    //             performedByUserId
    //         });

    //         if (!updatedJobProfile) {
    //             return res.status(404).json({
    //                 success: false,
    //                 message: successCodes.NOT_FOUND
    //             });
    //         }
    //         res.status(200).json({
    //             success: true,
    //             message: successCodes.SUCCESSFULLY_DATA_UPDATED,
    //             data: updatedJobProfile
    //         });
    //     } catch (error: any) {
    //         if(error.message.includes("Missing required fields")) {
    //             return res.status(400).json({
    //                 success: false,
    //                 message: "ErrorMessage: "+ ErrorMessages.E13
    //             });
    //         } else if (error.message.includes("Job profile not found")) {
    //             return res.status(404).json({
    //                 success: false,
    //                 message: "ErrorMessage: "+ ErrorMessages.E3
    //             });
    //         } else if (error.message.includes("Only department heads can approve job profiles")) {
    //             return res.status(403).json({
    //                 success: false,
    //                 message: "ErrorMessage: "+ ErrorMessages.E7
    //             });
    //         } else {
    //             res.status(500).json({
    //                 success: false,
    //                 message: "ErrorMessage: "+ ErrorMessages.E4
    //             });
    //         }
    //     }
    // });

    // API for acitivate or deactivate a job profile
    // jobProfileRouter.patch("/:id/status", async (req: Request, res: Response) => {
    //     try {
    //         const jobProfileId = parseInt(req.params.id);
    //         const { is_active, performedByUserId } = req.body;

    //         const updatedJobProfile = await toggleStatusJobProfileUseCase.execute({
    //             job_profile_id: jobProfileId,
    //             is_active,
    //             performedByUserId
    //         });

    //         if (!updatedJobProfile) {
    //             return res.status(404).json({
    //                 success: false,
    //                 message: successCodes.NOT_FOUND
    //             });
    //         }
    //         res.status(200).json({
    //             success: true,
    //             message: successCodes.SUCCESSFULLY_DATA_UPDATED,
    //             data: updatedJobProfile
    //         });
    //     } catch (error: any) {
    //         if(error.message.includes(ErrorMessages.E13)) {
    //             return res.status(400).json({
    //                 success: false,
    //                 message: "ErrorMessage: "+ ErrorMessages.E13
    //             });
    //         } else if (error.message.includes(ErrorMessages.E8)) {
    //             return res.status(404).json({
    //                 success: false,
    //                 message: "ErrorMessage: "+ ErrorMessages.E8
    //             });
    //         } else if (error.message.includes(ErrorMessages.E11)) {
    //             return res.status(404).json({
    //                 success: false,
    //                 message: "ErrorMessage: "+ ErrorMessages.E11
    //             });
    //         } else if (error.message.includes(ErrorMessages.E7)) {
    //             return res.status(403).json({
    //                 success: false,
    //                 message: "ErrorMessage: "+ ErrorMessages.E7
    //             });
    //         } else {
    //             res.status(500).json({
    //                 success: false,
    //                 message: "ErrorMessage: "+ ErrorMessages.E4
    //             });
    //         }
    //     }
    // });

    return jobProfileRouter;
}