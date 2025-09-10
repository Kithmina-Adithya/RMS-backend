import express, { Request, Response } from 'express';
import { JobProfileRepositoryImpl } from '../../data/data-sources/postgresql/job-profile-data-source';
import {
    GetAllJobProfilesUseCase,
    GetJobProfileByIdUseCase,
    GetJobProfilesByDepartmentUseCase,
    GetApprovedJobProfilesUseCase
} from '../../domain/use-cases/job_profile_use_case/get-all-job-profile';
import { validationMiddleware } from '../middlewares/validation.middleware';
import { createJobProfileValidation } from '../../validations/JobProfiles';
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

export default function JobProfileRouter() {
    const jobProfileRouter = express.Router();
    const jobProfileRepository = new JobProfileRepositoryImpl();

    jobProfileRouter.get('/', async (req: Request, res: Response) => {
        try {
        const useCase = new GetAllJobProfilesUseCase(jobProfileRepository);
        const jobProfiles = await useCase.execute();
        
        res.status(SuccessHttpStatusCode.OK).json({
            status: SuccessHttpStatusCode.OK,
            message: successCodes.SUCCESSFULLY_DATA_RETRIVED,
            data: jobProfiles
        });
    } catch (error) {
        console.error("Error fetching job profiles:", error);
        res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
            status: ErrorHttpStatusCode.INTERNAL_SERVER_ERROR,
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
        return res.status(ErrorHttpStatusCode.NOT_FOUND).json({
            status: ErrorHttpStatusCode.NOT_FOUND,
            message: successCodes.NOT_FOUND
        });
        }

        res.status(SuccessHttpStatusCode.OK).json({
            status: SuccessHttpStatusCode.OK,
            message: successCodes.SUCCESSFULLY_DATA_RETRIVED,
            data: jobProfile
        });
    } catch (error) {
        console.error("Error fetching job profile:", error);
        res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
            status: ErrorHttpStatusCode.INTERNAL_SERVER_ERROR,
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

        res.status(SuccessHttpStatusCode.OK).json({
            status: SuccessHttpStatusCode.OK,
            message: successCodes.SUCCESSFULLY_DATA_RETRIVED,
            data: jobProfiles
        });
    } catch (error) {
        console.error("Error fetching job profiles by department:", error);
        res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
            status: ErrorHttpStatusCode.INTERNAL_SERVER_ERROR,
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

        res.status(SuccessHttpStatusCode.OK).json({
            status: SuccessHttpStatusCode.OK,
            message: successCodes.SUCCESSFULLY_DATA_RETRIVED,
            data: jobProfiles
        });
    } catch (error) {
        console.error("Error fetching approved job profiles:", error);
        res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
            status: ErrorHttpStatusCode.INTERNAL_SERVER_ERROR,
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
            res.status(SuccessHttpStatusCode.CREATED).json({
                status: SuccessHttpStatusCode.CREATED,
                message: successCodes.SUCCESSFULLY_DATA_RETRIVED,
                data: jobProfile
            });
        } catch (error) {
            console.error("Error creating job profile:", error);
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                status: ErrorHttpStatusCode.INTERNAL_SERVER_ERROR,
                message: successCodes.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    });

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
                return res.status(ErrorHttpStatusCode.NOT_FOUND).json({
                    status: ErrorHttpStatusCode.NOT_FOUND,
                    message: successCodes.NOT_FOUND
                });
            }

            res.status(SuccessHttpStatusCode.OK).json({
                status: SuccessHttpStatusCode.OK,
                message: successCodes.SUCCESSFULLY_DATA_UPDATED,
                data: updatedJobProfile
            });
        } catch (error) {
            console.error("Error updating job profile approval status:", error);
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                status: ErrorHttpStatusCode.INTERNAL_SERVER_ERROR,
                message: successCodes.FAILD_TO_UPDATE_DATA,
                error: error instanceof Error ? error.message : successCodes.UNKNOWN_ERROR
            });
        }
    });

    return jobProfileRouter;
}