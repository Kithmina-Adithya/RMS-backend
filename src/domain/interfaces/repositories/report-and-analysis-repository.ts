import { ActiveVacanciesReportData, AllCandidatesReportData, AllJobProfilesReportData, AllUsersReportData, ClosedVacanciesReportData, DepartmentHeadsReportData, FeedbackReportData, GetAnalysisData, HRUsersReportData, RecruitmentSummaryReportData, UserActivityReportData, VacancyWiseApplicationsReportData } from "../../models/reports-and-analysis";

export interface ReportAndAnalysisRepository {
    getSummaryData(): Promise<GetAnalysisData>;
    getAllUsersReport(): Promise<AllUsersReportData[]>;
    getHRUsersReport(): Promise<HRUsersReportData[]>;
    getDepartmentHeadsReport(): Promise<DepartmentHeadsReportData[]>;
    getUserActivityReport(): Promise<UserActivityReportData[]>;
    getAllCandidatesReport(): Promise<AllCandidatesReportData[]>;
    getFeedbackReport(): Promise<FeedbackReportData[]>;
    getAllJobProfilesReport(): Promise<AllJobProfilesReportData[]>;
    getActiveVacanciesReport(): Promise<ActiveVacanciesReportData[]>;
    getClosedVacanciesReport(): Promise<ClosedVacanciesReportData[]>;
    getVacancyWiseApplicationsReport(): Promise<VacancyWiseApplicationsReportData[]>;
    getRecruitmentSummaryReport(): Promise<RecruitmentSummaryReportData>;
}