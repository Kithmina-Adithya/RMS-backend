import { GetClosedVacanciesReportsUseCase } from "../../interfaces/use-cases/reports-and-analysis/get-closed-vacancies-reports";
import { ReportAndAnalysisRepository } from "../../interfaces/repositories/report-and-analysis-repository";
import { ClosedVacanciesReportData } from "../../models/reports-and-analysis";

export class GetClosedVacanciesReports implements GetClosedVacanciesReportsUseCase {
    reportAndAnalysisRepository: ReportAndAnalysisRepository;

    constructor(reportAndAnalysisRepository: ReportAndAnalysisRepository) {
        this.reportAndAnalysisRepository = reportAndAnalysisRepository;
    }

    async execute(): Promise<ClosedVacanciesReportData[]> {
        const closedVacanciesReport = await this.reportAndAnalysisRepository.getClosedVacanciesReport();
        return closedVacanciesReport;
    }
}
