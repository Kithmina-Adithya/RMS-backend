import { GetAllJobProfilesReportsUseCase } from "../../interfaces/use-cases/reports-and-analysis/get-all-job-profiles-reports";
import { ReportAndAnalysisRepository } from "../../interfaces/repositories/report-and-analysis-repository";
import { AllJobProfilesReportData } from "../../models/reports-and-analysis";

export class GetAllJobProfilesReports implements GetAllJobProfilesReportsUseCase {
    reportAndAnalysisRepository: ReportAndAnalysisRepository;

    constructor(reportAndAnalysisRepository: ReportAndAnalysisRepository) {
        this.reportAndAnalysisRepository = reportAndAnalysisRepository;
    }

    async execute(): Promise<AllJobProfilesReportData[]> {
        const allJobProfilesReport = await this.reportAndAnalysisRepository.getAllJobProfilesReport();
        return allJobProfilesReport;
    }
}
