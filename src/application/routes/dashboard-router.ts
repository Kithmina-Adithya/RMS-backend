import express, { application } from "express";
import { Request, Response } from "express";
import { GetAdminDashboardData } from "../../domain/use-cases/Dashboards/admin-dashboard";
import { AdminDashboardImpl } from "../../data/data-sources/postgresql/admin-dashboard-data-source";
import { AppDataSource } from "../../infrastructure/connection/datasource";
import { UserEntity } from "../../infrastructure/entities/user-entity";
import { ApplicationEntity } from "../../infrastructure/entities/application-entity";
import { ActivityLogEntity } from "../../infrastructure/entities/activity-log-entity";
import { DepartmentEntity } from "../../infrastructure/entities/department-entity";
import { FeatureEntity } from "../../infrastructure/entities/feature-entity";
import { CandidateEntity } from "../../infrastructure/entities/candidates-entity";

export default function DashboardRouter() {
    const dashboardRouter = express.Router();

    const userRepository = AppDataSource.getRepository(UserEntity);
    const applicationRepository = AppDataSource.getRepository(ApplicationEntity);
    const departmentRepository = AppDataSource.getRepository(DepartmentEntity);
    const featureRepository = AppDataSource.getRepository(FeatureEntity);
    const candidateRepository = AppDataSource.getRepository(CandidateEntity);
    const activityLogRepository = AppDataSource.getRepository(ActivityLogEntity);
    
    const adminDashboardDataSource = new AdminDashboardImpl(userRepository, departmentRepository, featureRepository, candidateRepository, activityLogRepository);
    const getAdminDashboardDataUseCase = new GetAdminDashboardData(adminDashboardDataSource);

    dashboardRouter.get('/', async (req: Request, res: Response) => {
        try {
            const dashboardData = await getAdminDashboardDataUseCase.execute();
            return res.status(200).json({
                success: true,
                message: "Dashboard data fetched successfully.",
                data: dashboardData
            });
        } catch (error) {
            console.error("Error fetching dashboard data:", error);
            return res.status(500).json({
                success: false,
                message: "Failed to fetch dashboard data.",
                error: error instanceof Error ? error.message : "Unknown error",
            });
        }
    });

    return dashboardRouter;
}