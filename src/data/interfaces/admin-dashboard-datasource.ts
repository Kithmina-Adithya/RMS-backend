import { AdminDashboardData } from "../../domain/models/admin-dashboard";
import { UserRoleDistribution } from "../../domain/models/admin-dashboard";
import { DashboardStats } from "../../domain/models/admin-dashboard";
import { LoginAttempt } from "../../domain/models/admin-dashboard";
import { RecentActivity } from "../../domain/models/admin-dashboard";
import { TopActiveUser } from "../../domain/models/admin-dashboard";
import { SystemHealth } from "../../domain/models/admin-dashboard";

export interface AdminDashboardDataSource {
    getDashboardData(): Promise<AdminDashboardData>;
    getUserRoleDistribution(): Promise<UserRoleDistribution[]>;
    getDashboardStats(): Promise<DashboardStats>;
    getLoginAttempts(limit?: number): Promise<LoginAttempt[]>;
    getRecentActivities(limit?: number): Promise<RecentActivity[]>;
    getTopActiveUsers(limit?: number): Promise<TopActiveUser[]>;
    getSystemHealth(): Promise<SystemHealth>;
}