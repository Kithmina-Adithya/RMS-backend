export class ActivityLog {
  loggedId?: number;
  userId: number;
  action: string;
  timestamp?: Date;

  constructor(userId: number, action: string, loggedId?: number, timestamp?: Date) {
    this.loggedId = loggedId;
    this.userId = userId;
    this.action = action;
    this.timestamp = timestamp;
  }
}

export interface ActivityLogDetails{
  loggedId: number;
  userId: number;
  name?: string;
  role_id?: number;
  role_name?: string;
  department_id?: number;
  department_name?: string;
  job_profile_id?: number;
  job_profile_name?: string;
  action: string;
  timestamp: Date;
}