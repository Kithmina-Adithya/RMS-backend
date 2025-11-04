import { AllUsersReportData, DepartmentHeadsReportData, GetAnalysisData, HRUsersReportData, UserActivityReportData } from "../../models/reports-and-analysis";

export interface ReportAndAnalysisRepository {
    getSummaryData(): Promise<GetAnalysisData>;
    getAllUsersReport(): Promise<AllUsersReportData[]>;
    getHRUsersReport(): Promise<HRUsersReportData[]>;
    getDepartmentHeadsReport(): Promise<DepartmentHeadsReportData[]>;
    getUserActivityReport(): Promise<UserActivityReportData[]>;
}