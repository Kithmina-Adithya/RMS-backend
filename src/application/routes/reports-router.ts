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

export default function ReportsRouter() {
    const reportsRouter = express.Router();

    const userRepository = AppDataSource.getRepository(UserEntity);
    const applicationRepository = AppDataSource.getRepository(ApplicationEntity);
    const candidateRepository = AppDataSource.getRepository(CandidateEntity);
    const jobProfileRepository = AppDataSource.getRepository(JobProfileEntity);
    const vacancyRepository = AppDataSource.getRepository(VacancyEntity);
    const reportAndAnalysisRepository = new GetAnalysisDataSourceImpl(userRepository, applicationRepository, candidateRepository, jobProfileRepository, vacancyRepository);
    const reportAndAnalysisUseCase = new GetSummaryDetails(reportAndAnalysisRepository);
    const getAllUserReportsUseCase = new GetAllUserReports(reportAndAnalysisRepository);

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

    return reportsRouter;
}