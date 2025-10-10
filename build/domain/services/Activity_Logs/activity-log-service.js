"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ActivityLogService = void 0;
const activity_log_entity_1 = require("../../../infrastructure/entities/activity-log-entity");
class ActivityLogService {
    constructor(activityLogRepository) {
        this.activityLogRepository = activityLogRepository;
    }
    // Log general user activities
    logActivity(userId, action, details) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const actionString = details ? `${action}: ${details}` : action;
                //  create entity properly without constructor
                const activityLog = new activity_log_entity_1.ActivityLogEntity();
                activityLog.userId = userId;
                activityLog.action = actionString;
                console.log('Logging activity:', activityLog);
                yield this.activityLogRepository.createActivityLog(activityLog);
            }
            catch (error) {
                console.error('Failed to log activity:', error);
                // Don't throw error to avoid breaking the main flow
            }
        });
    }
    // Log user-specific actions
    logUserAction(performedByUserId, targetUserId, action) {
        return __awaiter(this, void 0, void 0, function* () {
            const details = `for user ID: ${targetUserId}`;
            yield this.logActivity(performedByUserId, action, details);
        });
    }
    // Log job profile-specific actions
    logJobProfileAction(performedByUserId, jobProfileId, action, details) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.logActivity(performedByUserId, action, `for Job Profile ID: ${jobProfileId} ${details}`);
        });
    }
    // Log vacancy-specific actions
    logVacancyAction(performedByUserId, vacancyId, action, details) {
        return __awaiter(this, void 0, void 0, function* () {
            yield this.logActivity(performedByUserId, action, `for Vacancy ID: ${vacancyId} ${details}`);
        });
    }
}
exports.ActivityLogService = ActivityLogService;
