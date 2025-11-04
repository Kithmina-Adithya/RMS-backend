import express from "express";
import { Request, Response } from "express";
import { ErrorHttpStatusCode } from "../../config/error.http.status.codes";
import { success } from "zod";
import { GetSummaryDetails } from "../../domain/use-cases/reports-and-analysis.ts/get-summary-details";
import { GetAnalysisDataSourceImpl } from "../../data/data-sources/postgresql/reports-and-analysis";
import { AppDataSource } from "../../infrastructure/connection/datasource";
import { UserEntity } from "../../infrastructure/entities/user-entity";
import { ApplicationEntity } from "../../infrastructure/entities/application-entity";
import { CandidateEntity } from "../../infrastructure/entities/candidates-entity";
import { JobProfileEntity } from "../../infrastructure/entities/job-profile-entity";
import { VacancyEntity } from "../../infrastructure/entities/vacancy-entity";
import { ExcelGenerator } from "../../domain/services/Excel-generator.ts/excel-generator";
import { get } from "http";
import { GetAllUserReports } from "../../domain/use-cases/reports-and-analysis.ts/get-all-user-reports";
import { GetHRUserReports } from "../../domain/use-cases/reports-and-analysis.ts/get-HR-user-reports";
import { DepartmentEntity } from "../../infrastructure/entities/department-entity";
import { ActivityLogEntity } from "../../infrastructure/entities/activity-log-entity";
import { GetDepartmentHeadsReport } from "../../domain/use-cases/reports-and-analysis.ts/get-department-head-reports";
import { GetAllUserActivityReports } from "../../domain/use-cases/reports-and-analysis.ts/get-user-activity-reports";

export default function ReportsRouter() {
    const reportsRouter = express.Router();

    const userRepository = AppDataSource.getRepository(UserEntity);
    const applicationRepository = AppDataSource.getRepository(ApplicationEntity);
    const candidateRepository = AppDataSource.getRepository(CandidateEntity);
    const jobProfileRepository = AppDataSource.getRepository(JobProfileEntity);
    const vacancyRepository = AppDataSource.getRepository(VacancyEntity);
    const departmentRepository = AppDataSource.getRepository(DepartmentEntity);
    const activityLogRepository = AppDataSource.getRepository(ActivityLogEntity);
    const reportAndAnalysisRepository = new GetAnalysisDataSourceImpl(
            userRepository, 
            applicationRepository, 
            candidateRepository, 
            jobProfileRepository, 
            vacancyRepository,
            departmentRepository,
            activityLogRepository
        );
    const reportAndAnalysisUseCase = new GetSummaryDetails(reportAndAnalysisRepository);
    const getAllUserReportsUseCase = new GetAllUserReports(reportAndAnalysisRepository);
    const getHRUserReportsUseCase = new GetHRUserReports(reportAndAnalysisRepository);
    const getDepartmentHeadsReportUseCase = new GetDepartmentHeadsReport(reportAndAnalysisRepository);
    const getUserActivityReportsUseCase = new GetAllUserActivityReports(reportAndAnalysisRepository);   

    // get summary details
    reportsRouter.get("/summary-details", async (req: Request, res: Response) => {
        try {
            const summaryDetails = await reportAndAnalysisUseCase.execute();
            res.status(200).json({
                success: true,
                data: summaryDetails,
            });
        } catch (error) {
            console.error("Error fetching summary details:", error);
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: error instanceof Error ? error.message : "Internal Server Error",
            });
        }
    });

    // Get all User Reports 
    reportsRouter.get("/download/all-users", async (req: Request, res: Response) => {
        try {
            const allUsersReport = await getAllUserReportsUseCase.execute();
            await ExcelGenerator.generateAllUsersReport(allUsersReport, res);
        } catch (error) {
            console.error("Error downloading all users report:", error);
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: error instanceof Error ? error.message : "Internal Server Error",
            });
        }
    });

    // Get HR User Reports
    reportsRouter.get("/download/hr-users", async (req: Request, res: Response) => {
        try {
            const hrUsersReport = await getHRUserReportsUseCase.execute();
            await ExcelGenerator.generateHRUsersReport(hrUsersReport, res);
        } catch (error) {
            console.error("Error downloading HR users report:", error);
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: error instanceof Error ? error.message : "Internal Server Error",
            });
        }
    });

    // Get Department Heads Reports
    reportsRouter.get("/download/department-heads", async (req: Request, res: Response) => {
        try {
            const departmentHeadsReport = await getDepartmentHeadsReportUseCase.execute();
            await ExcelGenerator.generateDepartmentHeadsReport(departmentHeadsReport, res);
        } catch (error) {
            console.error("Error downloading Department Heads report:", error);
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: error instanceof Error ? error.message : "Internal Server Error",
            });
        }
    });

    // Get User Activity Reports
    reportsRouter.get("/download/user-activity", async (req: Request, res: Response) => {
        try {
            const userActivityReport = await getUserActivityReportsUseCase.execute();
            await ExcelGenerator.generateUserActivityReport(userActivityReport, res);
        } catch (error) {
            console.error("Error downloading User Activity report:", error);
            res.status(ErrorHttpStatusCode.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: error instanceof Error ? error.message : "Internal Server Error",
            });
        }
    });

    return reportsRouter;
}