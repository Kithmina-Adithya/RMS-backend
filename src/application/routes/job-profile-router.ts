import express, { Request, Response } from 'express';
import { JobProfileRepositoryImpl } from '../../data/data-sources/postgresql/job-profile-data-source';
import {
    GetAllJobProfilesUseCase,
    GetJobProfileByIdUseCase,
    GetJobProfilesByDepartmentUseCase,
    GetApprovedJobProfilesUseCase
} from '../../domain/use-cases/job_profile_use_case/get-all-job-profile';

export default function JobProfileRouter() {
    const jobProfileRouter = express.Router();
    const jobProfileRepository = new JobProfileRepositoryImpl();

    jobProfileRouter.get('/', async (req: Request, res: Response) => {
        try {
        const useCase = new GetAllJobProfilesUseCase(jobProfileRepository);
        const jobProfiles = await useCase.execute();
        
        res.status(200).json({
        success: true,
        message: "Job profiles retrieved successfully",
        data: jobProfiles
        });
    } catch (error) {
        console.error("Error fetching job profiles:", error);
        res.status(500).json({
        success: false,
        message: "Failed to fetch job profiles",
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
            message: "Job profile not found"
        });
        }
        
        res.status(200).json({
        success: true,
        message: "Job profile retrieved successfully",
        data: jobProfile
        });
    } catch (error) {
        console.error("Error fetching job profile:", error);
        res.status(500).json({
        success: false,
        message: "Failed to fetch job profile",
        error: error instanceof Error ? error.message : "Unknown error"
        });
    }
    });

    // Get job profiles by department
    jobProfileRouter.get("/department/:departmentId", async (req: Request, res: Response) => {
    try {
        const departmentId = parseInt(req.params.departmentId);
        const useCase = new GetJobProfilesByDepartmentUseCase(jobProfileRepository);
        const jobProfiles = await useCase.execute(departmentId);
        
        res.status(200).json({
        success: true,
        message: "Job profiles retrieved successfully",
        data: jobProfiles
        });
    } catch (error) {
        console.error("Error fetching job profiles by department:", error);
        res.status(500).json({
        success: false,
        message: "Failed to fetch job profiles",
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
        message: "Approved job profiles retrieved successfully",
        data: jobProfiles
        });
    } catch (error) {
        console.error("Error fetching approved job profiles:", error);
        res.status(500).json({
        success: false,
        message: "Failed to fetch approved job profiles",
        error: error instanceof Error ? error.message : "Unknown error"
        });
    }
    });

    return jobProfileRouter;
}