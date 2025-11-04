import { GetUserActivityReportsUseCase } from "../../interfaces/use-cases/reports-and-analysis/get-user-activity-reports";
import { ReportAndAnalysisRepository } from "../../interfaces/repositories/report-and-analysis-repository";
import { UserActivityReportData } from "../../models/reports-and-analysis";

export class GetAllUserActivityReports implements GetUserActivityReportsUseCase {
    reportAndAnalysisRepository: ReportAndAnalysisRepository;

    constructor(reportAndAnalysisRepository: ReportAndAnalysisRepository) {
        this.reportAndAnalysisRepository = reportAndAnalysisRepository;
    }

    async execute(): Promise<UserActivityReportData[]> {
        return this.reportAndAnalysisRepository.getUserActivityReport();
    }
}