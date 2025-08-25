import { Repository } from "typeorm";
import { ActivityLogEntity } from "../../../infrastructure/entities/activity-log-entity";
import { ActivityLogDataSource } from "../../interfaces/activity-log-datasource";
import { ActivityLog } from "../../../domain/models/activity-log";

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

  // needed to add the get log funation too
}