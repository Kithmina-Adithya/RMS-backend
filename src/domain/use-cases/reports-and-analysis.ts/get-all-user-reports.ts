import { GetAllUserReportsUseCase } from "../../interfaces/use-cases/reports-and-analysis/get-all-user-reports";
import { ReportAndAnalysisRepository } from "../../interfaces/repositories/report-and-analysis-repository";
import { AllUsersReportData } from "../../models/reports-and-analysis";
import ExcelJS from 'exceljs';

export class GetAllUserReports implements GetAllUserReportsUseCase {
    reportAndAnalysisRepository: ReportAndAnalysisRepository;

    constructor(reportAndAnalysisRepository: ReportAndAnalysisRepository) {
        this.reportAndAnalysisRepository = reportAndAnalysisRepository;
    }

    async execute(): Promise<AllUsersReportData[]> {
        const allUsersReport = await this.reportAndAnalysisRepository.getAllUsersReport();
        return allUsersReport;
    }
}