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