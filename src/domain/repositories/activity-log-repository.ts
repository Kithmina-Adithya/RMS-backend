import { ActivityLogDataSource } from '../../data/interfaces/activity-log-datasource';
import { ActivityLog } from '../models/activity-log';
import { ActivityLogRepository } from '../interfaces/repositories/activity-log-repository';

export class ActivityLogRepositoryImpl implements ActivityLogRepository {
  activityLogDataSource: ActivityLogDataSource;

  constructor(activityLogDataSource: ActivityLogDataSource) {
    this.activityLogDataSource = activityLogDataSource;
  }

  async createActivityLog(activityLog: ActivityLog): Promise<ActivityLog> {
    return await this.activityLogDataSource.create(activityLog);
  }

  // get activity logs
}