import { DepartmentUserDashboardData, QuickStats, AssignedApplication, MyInterview, SelectionHistory, InterviewCalendarEvent, PendingFeedback } from "../../domain/models/department-user-dashboard";

export interface DepartmentUserDashboardDataSource {
    getDashboardData(userId: number): Promise<DepartmentUserDashboardData>;
    getQuickStats(userId: number): Promise<QuickStats>;
    getAssignedApplications(userId: number): Promise<AssignedApplication[]>;
    getMyInterviews(userId: number): Promise<MyInterview[]>;
    getSelectionHistory(userId: number): Promise<SelectionHistory[]>;
    getInterviewCalendar(userId: number): Promise<InterviewCalendarEvent[]>;
    getPendingFeedback(userId: number): Promise<PendingFeedback[]>;
}