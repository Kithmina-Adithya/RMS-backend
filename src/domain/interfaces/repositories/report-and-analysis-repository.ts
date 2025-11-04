import { AllUsersReportData, GetAnalysisData } from "../../models/reports-and-analysis";

export interface ReportAndAnalysisRepository {
    getSummaryData(): Promise<GetAnalysisData>;
    getAllUsersReport(): Promise<AllUsersReportData[]>;
}