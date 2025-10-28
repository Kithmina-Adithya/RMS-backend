import { ActivityLogDetails } from "../../models/activity-log";
import { GetActivityLogsUseCase } from "../../interfaces/use-cases/candidate/get-activity-logs-use-case";
import { ActivityLogDataSource } from "../../../data/interfaces/activity-log-datasource";

export class GetActivityLogs implements GetActivityLogsUseCase {
    private activityLogRepository: ActivityLogDataSource
    
    constructor(activityLogRepository: ActivityLogDataSource) {
        this.activityLogRepository = activityLogRepository;
    }

    async execute(): Promise<ActivityLogDetails[]> {
        return this.activityLogRepository.getAllActivityLogs();
    }
}