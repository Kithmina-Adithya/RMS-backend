import { ReportAndAnalysisRepository } from "../../interfaces/repositories/report-and-analysis-repository";
import { GetAllCandidatesReportUseCase } from "../../interfaces/use-cases/reports-and-analysis/get-all-candidate-reports";
import { AllCandidatesReportData } from "../../models/reports-and-analysis";

export class GetAllCandidatesReport implements GetAllCandidatesReportUseCase {
    reportAndAnalysisRepository: ReportAndAnalysisRepository;

    constructor(reportAndAnalysisRepository: ReportAndAnalysisRepository) {
        this.reportAndAnalysisRepository = reportAndAnalysisRepository;
    }

    async execute(): Promise<AllCandidatesReportData[]> {
        const allCandidatesReport = await this.reportAndAnalysisRepository.getAllCandidatesReport();
        return allCandidatesReport;
    }
}