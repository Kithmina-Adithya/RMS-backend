import { AllUsersReportData, DepartmentHeadsReportData, GetAnalysisData, HRUsersReportData, UserActivityReportData } from "../../domain/models/reports-and-analysis";

export interface GetAnalysisDataSource {
    getSummaryData(): Promise<GetAnalysisData>;
    getAllUsersReport(): Promise<AllUsersReportData[]>;
    getHRUsersReport(): Promise<HRUsersReportData[]>;
    getDepartmentHeadsReport(): Promise<DepartmentHeadsReportData[]>;
    getUserActivityReport(): Promise<UserActivityReportData[]>;
}