"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ActivityLog = void 0;
class ActivityLog {
    constructor(userId, action, loggedId, timestamp) {
        this.loggedId = loggedId;
        this.userId = userId;
        this.action = action;
        this.timestamp = timestamp;
    }
}
exports.ActivityLog = ActivityLog;
