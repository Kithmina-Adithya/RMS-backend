import express, { Request, Response } from 'express';
import { JobProfileRepositoryImpl } from '../../data/data-sources/postgresql/job-profile-data-source';
import {
    GetAllJobProfilesUseCase,
    GetJobProfileByIdUseCase,
    GetJobProfilesByDepartmentUseCase,
    GetApprovedJobProfilesUseCase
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
import { ApproveJobProfile } from '../../domain/use-cases/job_profile_use_case/approve-job-profile';
import successCodes from '../../config/success.codes';
import { upload_jobProfilePDF } from '../../infrastructure/services/multer_PDF';
import fs from 'fs';
import { cloudinary } from '../../infrastructure/connection/cloudinary';
import { ErrorMessages } from '../../config/error.messages';
import { ToggleStatusJobProfile } from '../../domain/use-cases/job_profile_use_case/toggle-status-job-profile';
import { JobProfilePdfService } from '../../domain/services/PDF_Uploads/job_profile_pdf_upload';

export default function JobProfileRouter() {
    const jobProfileRouter = express.Router();
    const jobProfileRepository = new JobProfileRepositoryImpl();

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

    // Get job profile by ID
    jobProfileRouter.get("/:id", async (req: Request, res: Response) => {
    try {
        const jobProfileId = parseInt(req.params.id);
        const useCase = new GetJobProfileByIdUseCase(jobProfileRepository);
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
    jobProfileRouter.get("/approved/list", async (req: Request, res: Response) => {
    try {
        const useCase = new GetApprovedJobProfilesUseCase(jobProfileRepository);
        const jobProfiles = await useCase.execute();

        res.status(200).json({
            success: true,
            message: successCodes.SUCCESSFULLY_DATA_RETRIVED,
            data: jobProfiles
        });
    } catch (error) {
        console.error("Error fetching approved job profiles:", error);
        res.status(500).json({
            success: false,
            message: successCodes.FAILD_TO_RETRIVE_DATA,
            error: error instanceof Error ? error.message : "Unknown error"
        });
    }
    });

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
    const jobProfilePdfService = new JobProfilePdfService();
    const approveJobProfileUseCase = new ApproveJobProfile(jobProfileRepository, userRepositoryImpl, activityLogService);
    const toggleStatusJobProfileUseCase = new ToggleStatusJobProfile(jobProfileRepository, userRepositoryImpl, activityLogService);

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

    jobProfileRouter.post("/create", 
        upload_jobProfilePDF.single('job_profile_pdf'), async (req: Request, res: Response) => {
            try {
                // Check if file was uploaded
                if (!req.file) {
                    return res.status(400).json({
                        success: false,
                        message: "PDF file is required"
                    });
                }

                // Extract data from request
                const { job_profile_title, department_id, performedByUserId } = req.body;

                // Clean title and validate required fields
                const cleanTitle = job_profile_title?.replace(/^"|"$/g, '') || '';
                
                if (!cleanTitle || !department_id || !performedByUserId) {
                    return res.status(400).json({
                        success: false,
                        message: ErrorMessages.E13
                    });
                }

                // Upload PDF to Cloudinary
                const uploadResult = await jobProfilePdfService.uploadJobProfilePdf({
                    job_profile_title: cleanTitle,
                    file: req.file
                });

                // Create job profile in database with PDF info
                // const jobProfileData = {
                //     job_title: cleanTitle,
                //     department_id: parseInt(department_id),
                //     performedByUserId: parseInt(performedByUserId),
                //     pdf_file_path: uploadResult.pdf_file_path,
                //     pdf_file_name: uploadResult.pdf_file_name,
                //     cloudinary_public_id: uploadResult.cloudinary_public_id
                // };

                // Add some sample data for this export interface CreateJobProfileRequest {
                // job_title: string;
                // department_id: number;
                // skills?: string;
                // values?: string;
                // knowledge?: string;
                // experience?: string;
                // approved_by?: number;
                // is_approved?: boolean | false;
                // performedByUserId: number;
                // is_active?: boolean | true;
                // pdf_file_path?: string;
                // pdf_file_name?: string;
                // cloudinary_public_id?: string;
                // }

                const temporarySampleData = {
                    job_title: cleanTitle,
                    department_id: parseInt(department_id),
                    performedByUserId: parseInt(performedByUserId),
                    pdf_file_path: uploadResult.pdf_file_path,
                    pdf_file_name: uploadResult.pdf_file_name,
                    cloudinary_public_id: uploadResult.cloudinary_public_id,
                    skills: "Sample skills",
                    values: "Sample values",
                    knowledge: "Sample knowledge",
                    experience: "Sample experience",
                    is_approved: false,
                    is_active: true,
                };

                const jobProfile = await createJobProfileUseCase.execute(temporarySampleData);
                // const jobProfile = await createJobProfileUseCase.execute(jobProfileData);

                res.status(201).json({
                    success: true,
                    message: "Job profile created successfully",
                    data: {
                        jobProfile,
                        uploadInfo: uploadResult
                    }
                });

            } catch (error) {
                // Clean up uploaded file if there's an error
                if (req.file && fs.existsSync(req.file.path)) {
                    fs.unlinkSync(req.file.path);
                }
                res.status(400).json({
                    success: false,
                    message: "Failed to create job profile",
                    error: error instanceof Error ? error.message : "Unknown error"
                });
            }
        }
    );

    // API for change the approval status of a job profile
    jobProfileRouter.patch("/:id/approve", async (req: Request, res: Response) => {
        try {
            const jobProfileId = parseInt(req.params.id);
            const { is_approved, performedByUserId } = req.body;

            const updatedJobProfile = await approveJobProfileUseCase.execute({
                job_profile_id: jobProfileId,
                is_approved,
                performedByUserId
            });

            if (!updatedJobProfile) {
                return res.status(404).json({
                    success: false,
                    message: successCodes.NOT_FOUND
                });
            }
            res.status(200).json({
                success: true,
                message: successCodes.SUCCESSFULLY_DATA_UPDATED,
                data: updatedJobProfile
            });
        } catch (error: any) {
            if(error.message.includes("Missing required fields")) {
                return res.status(400).json({
                    success: false,
                    message: "ErrorMessage: "+ ErrorMessages.E13
                });
            } else if (error.message.includes("Job profile not found")) {
                return res.status(404).json({
                    success: false,
                    message: "ErrorMessage: "+ ErrorMessages.E3
                });
            } else if (error.message.includes("Only department heads can approve job profiles")) {
                return res.status(403).json({
                    success: false,
                    message: "ErrorMessage: "+ ErrorMessages.E7
                });
            } else {
                res.status(500).json({
                    success: false,
                    message: "ErrorMessage: "+ ErrorMessages.E4
                });
            }
        }
    });

    // API for acitivate or deactivate a job profile
    jobProfileRouter.patch("/:id/status", async (req: Request, res: Response) => {
        try {
            const jobProfileId = parseInt(req.params.id);
            const { is_active, performedByUserId } = req.body;

            const updatedJobProfile = await toggleStatusJobProfileUseCase.execute({
                job_profile_id: jobProfileId,
                is_active,
                performedByUserId
            });

            if (!updatedJobProfile) {
                return res.status(404).json({
                    success: false,
                    message: successCodes.NOT_FOUND
                });
            }
            res.status(200).json({
                success: true,
                message: successCodes.SUCCESSFULLY_DATA_UPDATED,
                data: updatedJobProfile
            });
        } catch (error: any) {
            if(error.message.includes(ErrorMessages.E13)) {
                return res.status(400).json({
                    success: false,
                    message: "ErrorMessage: "+ ErrorMessages.E13
                });
            } else if (error.message.includes(ErrorMessages.E8)) {
                return res.status(404).json({
                    success: false,
                    message: "ErrorMessage: "+ ErrorMessages.E8
                });
            } else if (error.message.includes(ErrorMessages.E11)) {
                return res.status(404).json({
                    success: false,
                    message: "ErrorMessage: "+ ErrorMessages.E11
                });
            } else if (error.message.includes(ErrorMessages.E7)) {
                return res.status(403).json({
                    success: false,
                    message: "ErrorMessage: "+ ErrorMessages.E7
                });
            } else {
                res.status(500).json({
                    success: false,
                    message: "ErrorMessage: "+ ErrorMessages.E4
                });
            }
        }
    });

    return jobProfileRouter;
}