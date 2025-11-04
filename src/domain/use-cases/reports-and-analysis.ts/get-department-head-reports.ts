import { GetDepartmentHeadReportsUseCase } from "../../interfaces/use-cases/reports-and-analysis/get-department-head-reports";
import { ReportAndAnalysisRepository } from "../../interfaces/repositories/report-and-analysis-repository";
import { DepartmentHeadsReportData } from "../../models/reports-and-analysis";

export class GetDepartmentHeadsReport implements GetDepartmentHeadReportsUseCase {
    reportAndAnalysisRepository: ReportAndAnalysisRepository;
    constructor(reportAndAnalysisRepository: ReportAndAnalysisRepository) {
        this.reportAndAnalysisRepository = reportAndAnalysisRepository;
    }

    async execute(): Promise<DepartmentHeadsReportData[]> {
        return this.reportAndAnalysisRepository.getDepartmentHeadsReport();
    }
}