import { AllUsersReportData, GetAnalysisData } from "../../domain/models/reports-and-analysis";

export interface GetAnalysisDataSource {
    getSummaryData(): Promise<GetAnalysisData>;
    getAllUsersReport(): Promise<AllUsersReportData[]>;
}