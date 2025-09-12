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
import { ActivityLogService } from '../../domain/services/activity-log-service';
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
import { SuccessHttpStatusCode } from '../../config/success.http.status.codes';
import successCodes from '../../config/success.codes';
import { ErrorHttpStatusCode } from '../../config/error.http.status.codes';
import { upload_jobProfilePDF } from '../../infrastructure/services/multer_PDF';
import fs from 'fs';
import { Folder } from 'lucide-react';
import { cloudinary } from '../../infrastructure/connection/cloudinary';
import { override } from 'joi';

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
    const approveJobProfileUseCase = new ApproveJobProfile(jobProfileRepository, userRepositoryImpl);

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

    jobProfileRouter.post("/upload", 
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

                req.body.job_profile_title = job_profile_title?.replace(/^"|"$/g, '') || '';

                console.log("Cleaned data:", {
                    job_profile_title,
                    department_id,
                    performedByUserId
                });

                // Basic validation of required fields
                if (!job_profile_title || !department_id || !performedByUserId) {
                    return res.status(400).json({
                        success: false,
                        message: "Missing required fields: job_profile_title, department_id, or performedByUserId"
                    });
                }

                // Validate file type
                const fileExtension = req.file.originalname.split('.').pop()?.toLowerCase();
                console.log("File extension:", fileExtension);

                if (fileExtension !== 'pdf') {
                    console.log("Invalid file type");
                    if (fs.existsSync(req.file.path)) {
                        fs.unlinkSync(req.file.path);
                    }
                    return res.status(400).json({
                        success: false,
                        message: "Only PDF files are allowed"
                    });
                }

                // Upload file to Cloudinary with better error handling
                let cloudinaryResponse;
                try {
                    // Create a safe public_id (remove special characters and spaces)
                    const safeTitle = job_profile_title.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase();
                    const publicId = `job_profiles/${safeTitle}-${Date.now()}`;
                    
                    console.log("Upload parameters:", {
                        path: req.file.path,
                        folder: 'job_profiles',
                        resource_type: "raw",
                        public_id: publicId
                    });

                    cloudinaryResponse = await cloudinary.uploader.upload(req.file.path, {
                        folder: 'job_profiles',
                        resource_type: "raw",
                        public_id: publicId,
                        use_filename: false,
                        unique_filename: true
                    });
                    
                    console.log("Cloudinary upload successful:", {
                        secure_url: cloudinaryResponse.secure_url,
                        public_id: cloudinaryResponse.public_id,
                        resource_type: cloudinaryResponse.resource_type
                    });
                    
                } catch (cloudinaryError: any) {
                    // Clean up file
                    if (fs.existsSync(req.file.path)) {
                        fs.unlinkSync(req.file.path);
                    }

                    let errorMessage = "Failed to upload file to cloud storage";
                    if (cloudinaryError.error?.http_code === 401) {
                        errorMessage = "Cloudinary authentication failed. Check your API credentials.";
                    } else if (cloudinaryError.error?.http_code === 404) {
                        errorMessage = "Cloudinary configuration error. Check your cloud name.";
                    } else if (cloudinaryError.message?.includes('Invalid JSON')) {
                        errorMessage = "Cloudinary configuration error. Please verify your credentials.";
                    }

                    return res.status(500).json({
                        success: false,
                        message: errorMessage,
                        error: cloudinaryError.message,
                        debug: process.env.NODE_ENV === 'development' ? {
                            http_code: cloudinaryError.error?.http_code,
                            cloudinary_error: cloudinaryError.error
                        } : undefined
                    });
                }

                // Clean up the temporary file after successful upload
                if (fs.existsSync(req.file.path)) {
                    fs.unlinkSync(req.file.path);
                    console.log("Temporary file cleaned up");
                }

                // Prepare response data
                const responseData = {
                    job_profile_title,
                    department_id: parseInt(department_id),
                    performedByUserId: parseInt(performedByUserId),
                    pdf_file_path: cloudinaryResponse.secure_url,
                    pdf_file_name: req.file.originalname,
                    cloudinary_public_id: cloudinaryResponse.public_id,
                    file_size: req.file.size,
                    upload_timestamp: new Date().toISOString()
                };

                console.log("Sending successful response");

                res.status(201).json({
                    success: true,
                    message: "Job profile PDF uploaded successfully",
                    data: responseData
                });

            } catch (error) {
                // Clean up uploaded file if there's an error
                if (req.file && fs.existsSync(req.file.path)) {
                    fs.unlinkSync(req.file.path);
                }
                
                console.error("Error creating job profile with PDF:", error);
                res.status(500).json({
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
        } catch (error) {
            console.error("Error updating job profile approval status:", error);
            res.status(500).json({
                success: false,
                message: successCodes.FAILD_TO_UPDATE_DATA,
                error: error instanceof Error ? error.message : successCodes.UNKNOWN_ERROR
            });
        }
    });

    return jobProfileRouter;
}