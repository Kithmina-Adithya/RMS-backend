import { GetActiveVacanciesReportsUseCase } from "../../interfaces/use-cases/reports-and-analysis/get-active-vacancies-reports";
import { ReportAndAnalysisRepository } from "../../interfaces/repositories/report-and-analysis-repository";
import { ActiveVacanciesReportData } from "../../models/reports-and-analysis";

export class GetActiveVacanciesReports implements GetActiveVacanciesReportsUseCase {
    reportAndAnalysisRepository: ReportAndAnalysisRepository;

    constructor(reportAndAnalysisRepository: ReportAndAnalysisRepository) {
        this.reportAndAnalysisRepository = reportAndAnalysisRepository;
    }

    async execute(): Promise<ActiveVacanciesReportData[]> {
        const activeVacanciesReport = await this.reportAndAnalysisRepository.getActiveVacanciesReport();
        return activeVacanciesReport;
    }
}
