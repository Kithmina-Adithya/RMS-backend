import { ActivityLog } from "../../domain/models/activity-log";

export interface ActivityLogDataSource {
    create(log: ActivityLog): Promise<ActivityLog>;
    // need to add the get log interface too
}