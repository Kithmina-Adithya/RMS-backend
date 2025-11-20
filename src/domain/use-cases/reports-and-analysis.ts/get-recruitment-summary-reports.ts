import { GetRecruitmentSummaryReportsUseCase } from "../../interfaces/use-cases/reports-and-analysis/get-recruitment-summary-reports";
import { ReportAndAnalysisRepository } from "../../interfaces/repositories/report-and-analysis-repository";
import { RecruitmentSummaryReportData } from "../../models/reports-and-analysis";

export class GetRecruitmentSummaryReports implements GetRecruitmentSummaryReportsUseCase {
    reportAndAnalysisRepository: ReportAndAnalysisRepository;

    constructor(reportAndAnalysisRepository: ReportAndAnalysisRepository) {
        this.reportAndAnalysisRepository = reportAndAnalysisRepository;
    }

    async execute(): Promise<RecruitmentSummaryReportData> {
        const recruitmentSummaryReport = await this.reportAndAnalysisRepository.getRecruitmentSummaryReport();
        return recruitmentSummaryReport;
    }
}
