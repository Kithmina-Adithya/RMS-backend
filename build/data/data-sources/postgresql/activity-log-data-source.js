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
exports.ActivityLogDataSourceImpl = void 0;
const activity_log_entity_1 = require("../../../infrastructure/entities/activity-log-entity");
const activity_log_1 = require("../../../domain/models/activity-log");
class ActivityLogDataSourceImpl {
    constructor(activityLogRepository) {
        this.activityLogRepository = activityLogRepository;
    }
    create(activityLog) {
        return __awaiter(this, void 0, void 0, function* () {
            const activityLogEntity = new activity_log_entity_1.ActivityLogEntity();
            activityLogEntity.userId = activityLog.userId;
            activityLogEntity.action = activityLog.action;
            const savedEntity = yield this.activityLogRepository.save(activityLogEntity);
            return new activity_log_1.ActivityLog(savedEntity.userId, savedEntity.action, savedEntity.loggedId, savedEntity.timestamp);
        });
    }
}
exports.ActivityLogDataSourceImpl = ActivityLogDataSourceImpl;
