import { ReportAndAnalysisRepository } from "../../interfaces/repositories/report-and-analysis-repository";
import { GetHRUserReportsUseCase } from "../../interfaces/use-cases/reports-and-analysis/get-HR-user-report";
import { HRUsersReportData } from "../../models/reports-and-analysis";

export class GetHRUserReports implements GetHRUserReportsUseCase {
    reportAndAnalysisRepository: ReportAndAnalysisRepository;

    constructor(reportAndAnalysisRepository: ReportAndAnalysisRepository) {
        this.reportAndAnalysisRepository = reportAndAnalysisRepository;
    }

    async execute(): Promise<HRUsersReportData[]> {
        return this.reportAndAnalysisRepository.getHRUsersReport();
    }
}