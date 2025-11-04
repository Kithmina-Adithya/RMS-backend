import { ReportAndAnalysisRepository } from "../../interfaces/repositories/report-and-analysis-repository";
import { GetAnalysisDataUseCase } from "../../interfaces/use-cases/reports-and-analysis/reports-and-analysis-use-case";
import { GetAnalysisData } from "../../models/reports-and-analysis";

export class GetSummaryDetails implements GetAnalysisDataUseCase {
    reportAndAnalysisRepository: ReportAndAnalysisRepository;

    constructor(reportAndAnalysisRepository: ReportAndAnalysisRepository) {
        this.reportAndAnalysisRepository = reportAndAnalysisRepository;
    }
    
    async execute(): Promise<GetAnalysisData> {
        return this.reportAndAnalysisRepository.getSummaryData();
    }
}