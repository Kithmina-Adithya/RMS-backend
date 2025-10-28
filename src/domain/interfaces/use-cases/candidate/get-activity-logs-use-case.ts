import { ActivityLogDetails } from "../../../models/activity-log";

export interface GetActivityLogsUseCase {
    execute(): Promise<ActivityLogDetails[]>;
}