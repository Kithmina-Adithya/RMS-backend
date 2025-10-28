import { ActivityLogDataSource } from '../../data/interfaces/activity-log-datasource';
import { ActivityLog, ActivityLogDetails } from '../models/activity-log';
import { ActivityLogRepository } from '../interfaces/repositories/activity-log-repository';

export class ActivityLogRepositoryImpl implements ActivityLogRepository {
  activityLogDataSource: ActivityLogDataSource;

  constructor(activityLogDataSource: ActivityLogDataSource) {
    this.activityLogDataSource = activityLogDataSource;
  }

  async createActivityLog(activityLog: ActivityLog): Promise<ActivityLog> {
    return await this.activityLogDataSource.create(activityLog);
  }

  async getAllActivityLogs(): Promise<ActivityLogDetails[]> {
    return await this.activityLogDataSource.getAllActivityLogs();
  }

  async getActivityLogById(loggedId: number): Promise<ActivityLogDetails | null> {
    return await this.activityLogDataSource.getActivityLogById(loggedId);
  }

  // get activity logs
}