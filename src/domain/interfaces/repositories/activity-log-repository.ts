import { ActivityLog, ActivityLogDetails } from '../../models/activity-log';

export interface ActivityLogRepository {
  createActivityLog(activityLog: ActivityLog): Promise<ActivityLog>;
  getAllActivityLogs(): Promise<ActivityLogDetails[]>;
  getActivityLogById(loggedId: number): Promise<ActivityLogDetails | null>;
}