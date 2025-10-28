import { ActivityLog, ActivityLogDetails } from "../../domain/models/activity-log";

export interface ActivityLogDataSource {
    create(log: ActivityLog): Promise<ActivityLog>;
    getAllActivityLogs(): Promise<ActivityLogDetails[]>;
    getActivityLogById(loggedId: number): Promise<ActivityLogDetails | null>;
    // need to add the get log interface too
}