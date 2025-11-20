import { GetVacancyWiseApplicationsReportsUseCase } from "../../interfaces/use-cases/reports-and-analysis/get-vacancy-wise-applications-reports";
import { ReportAndAnalysisRepository } from "../../interfaces/repositories/report-and-analysis-repository";
import { VacancyWiseApplicationsReportData } from "../../models/reports-and-analysis";

export class GetVacancyWiseApplicationsReports implements GetVacancyWiseApplicationsReportsUseCase {
    reportAndAnalysisRepository: ReportAndAnalysisRepository;

    constructor(reportAndAnalysisRepository: ReportAndAnalysisRepository) {
        this.reportAndAnalysisRepository = reportAndAnalysisRepository;
    }

    async execute(): Promise<VacancyWiseApplicationsReportData[]> {
        const vacancyWiseApplicationsReport = await this.reportAndAnalysisRepository.getVacancyWiseApplicationsReport();
        return vacancyWiseApplicationsReport;
    }
}
