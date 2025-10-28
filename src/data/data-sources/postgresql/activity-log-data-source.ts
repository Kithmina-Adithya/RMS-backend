import { Repository } from "typeorm";
import { ActivityLogEntity } from "../../../infrastructure/entities/activity-log-entity";
import { ActivityLogDataSource } from "../../interfaces/activity-log-datasource";
import { ActivityLog, ActivityLogDetails } from "../../../domain/models/activity-log";

export class ActivityLogDataSourceImpl implements ActivityLogDataSource {
  private activityLogRepository: Repository<ActivityLogEntity>;

  constructor(activityLogRepository: Repository<ActivityLogEntity>) {
    this.activityLogRepository = activityLogRepository;
  }

  async create(activityLog: ActivityLog): Promise<ActivityLog> {
    const activityLogEntity = new ActivityLogEntity();
    activityLogEntity.userId = activityLog.userId;
    activityLogEntity.action = activityLog.action;

    const savedEntity = await this.activityLogRepository.save(activityLogEntity);

    return new ActivityLog(
      savedEntity.userId,
      savedEntity.action,
      savedEntity.loggedId,
      savedEntity.timestamp
    );
  }

  async getAllActivityLogs(): Promise<ActivityLogDetails[]> {
    const activityLogs = await this.activityLogRepository
      .createQueryBuilder("activity_log")
      .leftJoinAndSelect("activity_log.user", "user")
      .leftJoinAndSelect("user.role", "role")
      .leftJoinAndSelect("user.jobProfile", "jobProfile")
      .leftJoinAndSelect("jobProfile.department", "department")
      .orderBy("activity_log.timestamp", "DESC")
      .getMany();

    return activityLogs.map((log) => ({
      loggedId: log.loggedId,
      userId: log.userId,
      name: log.user?.name,
      role_id: log.user?.role_id,
      role_name: log.user?.role?.role_name,
      department_id: log.user?.jobProfile?.department_id,
      department_name: log.user?.jobProfile?.department?.department_name,
      job_profile_id: log.user?.job_profile_id,
      job_profile_name: log.user?.jobProfile?.job_profile_title,
      action: log.action,
      timestamp: log.timestamp,
    }));
  }

  // Get a single activity log by ID with all details
  async getActivityLogById(loggedId: number): Promise<ActivityLogDetails | null> {
    const activityLog = await this.activityLogRepository
      .createQueryBuilder("activity_log")
      .leftJoinAndSelect("activity_log.user", "user")
      .leftJoinAndSelect("user.role", "role")
      .leftJoinAndSelect("user.jobProfile", "jobProfile")
      .leftJoinAndSelect("jobProfile.department", "department")
      .where("activity_log.loggedId = :loggedId", { loggedId })
      .getOne();

    if (!activityLog) {
      return null;
    }

    return {
      loggedId: activityLog.loggedId,
      userId: activityLog.userId,
      name: activityLog.user?.name,
      role_id: activityLog.user?.role_id,
      role_name: activityLog.user?.role?.role_name,
      department_id: activityLog.user?.jobProfile?.department_id,
      department_name: activityLog.user?.jobProfile?.department?.department_name,
      job_profile_id: activityLog.user?.job_profile_id,
      job_profile_name: activityLog.user?.jobProfile?.job_profile_title,
      action: activityLog.action,
      timestamp: activityLog.timestamp,
    };
  }
  // needed to add the get log funation too
}