import { HRDashboardData, InterviewCalendar, QuickStats, RecruitmentStage } from "../../domain/models/HR-dashboard";

export interface HRDashboardDataSource {
    getDashboardData(userId?: number): Promise<HRDashboardData>;
    getQuickStats(departmentId: number | null): Promise<QuickStats>;
    getActiveVacanciesCount(departmentId: number | null): Promise<number>;
    getJobProfilesCount(departmentId: number | null): Promise<number>;
    getTotalCandidatesCount(departmentId: number | null): Promise<number>;
    getActiveUsersCount(departmentId: number | null): Promise<number>;
    getInterviewCalendar(departmentId: number | null): Promise<InterviewCalendar[]>;
    getRecruitmentStages(departmentId: number | null): Promise<RecruitmentStage[]>;
}