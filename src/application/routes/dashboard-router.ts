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
import { GetHRDashboard } from "../../domain/use-cases/Dashboards/HR-dashboard";
import { HRDashboardImpl } from "../../data/data-sources/postgresql/HR-dashboard-data-source";
import { VacancyEntity } from "../../infrastructure/entities/vacancy-entity";
import { JobProfileEntity } from "../../infrastructure/entities/job-profile-entity";
import { InterviewEntity } from "../../infrastructure/entities/interview-entity";
import { GetDepartmentUserDashboard } from "../../domain/use-cases/Dashboards/department-user-dashboard";
import { DepartmentUserDashboardImpl } from "../../data/data-sources/postgresql/department-user-data-source";
import { InterviewUserEntity } from "../../infrastructure/entities/interview-user-entity";
import { GetActivityLogs } from "../../domain/use-cases/Dashboards/get-activity-logs";
import { ActivityLogDataSourceImpl } from "../../data/data-sources/postgresql/activity-log-data-source";

export default function DashboardRouter() {
    const dashboardRouter = express.Router();

    const userRepository = AppDataSource.getRepository(UserEntity);
    const applicationRepository = AppDataSource.getRepository(ApplicationEntity);
    const departmentRepository = AppDataSource.getRepository(DepartmentEntity);
    const featureRepository = AppDataSource.getRepository(FeatureEntity);
    const candidateRepository = AppDataSource.getRepository(CandidateEntity);
    const activityLogRepository = AppDataSource.getRepository(ActivityLogEntity);
    const vacancyRepository = AppDataSource.getRepository(VacancyEntity);
    const jobProfileRepository = AppDataSource.getRepository(JobProfileEntity);
    const interviewRepository = AppDataSource.getRepository(InterviewEntity);
    const interviewUserRepository = AppDataSource.getRepository(InterviewUserEntity);
    
    const adminDashboardDataSource = new AdminDashboardImpl(userRepository, departmentRepository, featureRepository, candidateRepository, activityLogRepository);
    const getAdminDashboardDataUseCase = new GetAdminDashboardData(adminDashboardDataSource);

    const getHRDashboardDataSource = new HRDashboardImpl(userRepository, vacancyRepository, jobProfileRepository, candidateRepository, applicationRepository, interviewRepository);
    const hrDashboardDataUseCase = new GetHRDashboard(getHRDashboardDataSource);

    const departmentUserDataSource = new DepartmentUserDashboardImpl(applicationRepository, interviewRepository, interviewUserRepository);
    const departmentUserUseCase = new GetDepartmentUserDashboard(departmentUserDataSource);

    const activityLogDataSource = new ActivityLogDataSourceImpl(activityLogRepository);
    const activityLogUseCase = new GetActivityLogs(activityLogDataSource);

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

    dashboardRouter.get('/HR/:userId', async (req: Request, res: Response) => {
        try {
            const userId = parseInt(req.params?.userId);
            const dashboardData = await hrDashboardDataUseCase.execute(userId);
            return res.status(200).json({
                success: true,
                message: "Dashboard data fetched successfully.",
                data: dashboardData
            });
        } catch (error) {
            console.error("Error fetching dashboard data:", error);
            return res.status(500).json({
                success: false,
                message: error instanceof Error ? error.message : "Unknown error",
                error: "Failed to fetch dashboard data.",
            });
        }
    });

    dashboardRouter.get('/dptUser/:userId', async (req: Request, res: Response) => {
        try {
            const userId = parseInt(req.params?.userId);
            const dashboardData = await departmentUserUseCase.execute(userId);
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

    dashboardRouter.get('/activity-logs', async (req: Request, res: Response) => {
        try {
            const activityLogs = await activityLogUseCase.execute();
            return res.status(200).json({
                success: true,
                message: "Activity logs fetched successfully.",
                data: activityLogs
            });
        } catch (error) {
            console.error("Error fetching activity logs:", error);
            return res.status(500).json({
                success: false,
                message: error instanceof Error ? error.message : "Unknown error",
                error: "Failed to fetch activity logs."
            });
        }
    });

    return dashboardRouter;
}