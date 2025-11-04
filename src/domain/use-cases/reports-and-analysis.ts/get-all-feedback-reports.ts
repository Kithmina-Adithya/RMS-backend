import { ReportAndAnalysisRepository } from "../../interfaces/repositories/report-and-analysis-repository";
import { GetFeedbackReportUseCase } from "../../interfaces/use-cases/reports-and-analysis/get-all-feedback-reports";
import { FeedbackReportData } from "../../models/reports-and-analysis";

export class GetFeedbackReport implements GetFeedbackReportUseCase {
    reportAndAnalysisRepository: ReportAndAnalysisRepository;

    constructor(reportAndAnalysisRepository: ReportAndAnalysisRepository) {
        this.reportAndAnalysisRepository = reportAndAnalysisRepository;
    }

    async execute(): Promise<FeedbackReportData[]> {
        const feedbackReport = await this.reportAndAnalysisRepository.getFeedbackReport();
        return feedbackReport;
    }
}