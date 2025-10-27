import { AdminDashboardDataSource } from "../../interfaces/admin-dashboard-datasource";
import { UserEntity } from "../../../infrastructure/entities/user-entity";
import { RoleEntity } from "../../../infrastructure/entities/role-entity";
import { DepartmentEntity } from "../../../infrastructure/entities/department-entity";
import { FeatureEntity } from "../../../infrastructure/entities/feature-entity";
import { CandidateEntity } from "../../../infrastructure/entities/candidates-entity"; 
import { ActivityLogEntity } from "../../../infrastructure/entities/activity-log-entity";
import { Repository } from "typeorm";
import { AdminDashboardData } from "../../../domain/models/admin-dashboard";
import { UserRoleDistribution } from "../../../domain/models/admin-dashboard";
import { DashboardStats } from "../../../domain/models/admin-dashboard";
import { LoginAttempt } from "../../../domain/models/admin-dashboard";
import { RecentActivity } from "../../../domain/models/admin-dashboard";
import { SystemHealth } from "../../../domain/models/admin-dashboard";
import { TopActiveUser } from "../../../domain/models/admin-dashboard";
import * as os from 'os';

export class AdminDashboardImpl implements AdminDashboardDataSource {

    private userRepository: Repository<UserEntity>;
    private departmentRepository: Repository<DepartmentEntity>;
    private featureRepository: Repository<FeatureEntity>;
    private candidateRepository: Repository<CandidateEntity>;
    private activityLogRepository: Repository<ActivityLogEntity>;
    private startTime: number;

    constructor(
        userRepository: Repository<UserEntity>,
        departmentRepository: Repository<DepartmentEntity>,
        featureRepository: Repository<FeatureEntity>,
        candidateRepository: Repository<CandidateEntity>,
        activityLogRepository: Repository<ActivityLogEntity>
    ) {
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.featureRepository = featureRepository;
        this.candidateRepository = candidateRepository;
        this.activityLogRepository = activityLogRepository;
        this.startTime = Date.now();
    }

    async getDashboardData(): Promise<AdminDashboardData> {
        const [
        user_role_distribution,
        dashboard_stats,
        login_attempts,
        recent_activities,
        top_active_users,
        system_health
        ] = await Promise.all([
        this.getUserRoleDistribution(),
        this.getDashboardStats(),
        this.getLoginAttempts(10),
        this.getRecentActivities(10),
        this.getTopActiveUsers(5),
        this.getSystemHealth()
        ]);

        return {
        user_role_distribution,
        dashboard_stats,
        login_attempts,
        recent_activities,
        top_active_users,
        system_health
        };
    }

    async getUserRoleDistribution(): Promise<UserRoleDistribution[]> {
        const distribution = await this.userRepository
        .createQueryBuilder("user")
        .select("user.role_id", "role_id")
        .addSelect("role.role_name", "role_name")
        .addSelect("COUNT(user.id)", "user_count")
        .leftJoin("user.role", "role")
        .where("user.is_active = :isActive", { isActive: true })
        .groupBy("user.role_id")
        .addGroupBy("role.role_name")
        .getRawMany();

        return distribution.map(item => ({
        role_id: parseInt(item.role_id),
        role_name: item.role_name || "No Role",
        user_count: parseInt(item.user_count)
        }));
    }

    async getDashboardStats(): Promise<DashboardStats> {
        const now = new Date();
        const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

        const [
        total_users,
        total_departments,
        total_features,
        recruited_candidates_this_month
        ] = await Promise.all([
        this.userRepository.count({ where: { is_active: true } }),
        this.departmentRepository.count({ where: { is_active: true } }),
        this.featureRepository.count({ where: { is_active: true } }),
        this.candidateRepository
            .createQueryBuilder("candidate")
            .where("candidate.status = :status", { status: "Recruited" })
            .andWhere("candidate.join_date >= :firstDay", { firstDay: firstDayOfMonth })
            .andWhere("candidate.join_date <= :lastDay", { lastDay: lastDayOfMonth })
            .getCount()
        ]);

        return {
        total_users,
        total_departments,
        total_features,
        recruited_candidates_this_month
        };
    }

    async getLoginAttempts(limit: number = 10): Promise<LoginAttempt[]> {
        const loginLogs = await this.activityLogRepository
        .createQueryBuilder("log")
        .select([
            "log.userId",
            "log.timestamp",
            "user.name",
            "user.role_id",
            "role.role_name"
        ])
        .leftJoin("log.user", "user")
        .leftJoin("user.role", "role")
        .where("LOWER(log.action) LIKE :action", { action: "%login%" })
        .orderBy("log.timestamp", "DESC")
        .limit(limit)
        .getMany();

        return loginLogs.map(log => ({
        user_id: log.userId,
        user_name: log.user?.name || "Unknown User",
        role_id: log.user?.role_id || 0,
        role_name: log.user?.role?.role_name || "No Role",
        timestamp: log.timestamp
        }));
    }

    async getRecentActivities(limit: number = 10): Promise<RecentActivity[]> {
        const activities = await this.activityLogRepository
        .createQueryBuilder("log")
        .select([
            "log.loggedId",
            "log.userId",
            "log.action",
            "log.timestamp",
            "user.name"
        ])
        .leftJoin("log.user", "user")
        .orderBy("log.timestamp", "DESC")
        .limit(limit)
        .getMany();

        return activities.map(activity => ({
        logged_id: activity.loggedId,
        user_id: activity.userId,
        user_name: activity.user?.name || "Unknown User",
        action: activity.action,
        timestamp: activity.timestamp
        }));
    }

    async getTopActiveUsers(limit: number = 5): Promise<TopActiveUser[]> {
        const topUsers = await this.activityLogRepository
        .createQueryBuilder("log")
        .select("log.userId", "user_id")
        .addSelect("user.name", "user_name")
        .addSelect("role.role_name", "role_name")
        .addSelect("COUNT(log.loggedId)", "activity_count")
        .leftJoin("log.user", "user")
        .leftJoin("user.role", "role")
        .groupBy("log.userId")
        .addGroupBy("user.name")
        .addGroupBy("role.role_name")
        .orderBy("activity_count", "DESC")
        .limit(limit)
        .getRawMany();

        return topUsers.map(user => ({
        user_id: parseInt(user.user_id),
        user_name: user.user_name || "Unknown User",
        role_name: user.role_name || "No Role",
        activity_count: parseInt(user.activity_count)
        }));
    }

    async getSystemHealth(): Promise<SystemHealth> {
        const uptime = Math.floor((Date.now() - this.startTime) / 1000);
        const totalMemory = os.totalmem() / (1024 * 1024); // Convert to MB
        const freeMemory = os.freemem() / (1024 * 1024); // Convert to MB
        const usedMemory = totalMemory - freeMemory;
        const memoryUsagePercentage = (usedMemory / totalMemory) * 100;

        // CPU usage calculation (average load)
        const cpuLoad = os.loadavg()[0]; // 1-minute load average
        const cpuCount = os.cpus().length;
        const cpuUsagePercentage = Math.min((cpuLoad / cpuCount) * 100, 100);

        return {
        uptime,
        server_load: {
            cpu_usage: parseFloat(cpuUsagePercentage.toFixed(2)),
            memory_usage: parseFloat(memoryUsagePercentage.toFixed(2)),
            total_memory: parseFloat(totalMemory.toFixed(2)),
            free_memory: parseFloat(freeMemory.toFixed(2))
        }
        };
    }
}