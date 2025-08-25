import { ActivityLog } from '../../models/activity-log';

export interface ActivityLogRepository {
  createActivityLog(activityLog: ActivityLog): Promise<ActivityLog>;
  // need to add the getActivityLog interface too
}