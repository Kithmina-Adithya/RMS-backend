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
exports.InterviewRepositoryImpl = void 0;
const datasource_1 = require("../../../infrastructure/connection/datasource");
const application_entity_1 = require("../../../infrastructure/entities/application-entity");
const interview_entity_1 = require("../../../infrastructure/entities/interview-entity");
const interview_status_entity_1 = require("../../../infrastructure/entities/interview-status-entity");
const interview_user_entity_1 = require("../../../infrastructure/entities/interview-user-entity");
const typeorm_1 = require("typeorm");
class InterviewRepositoryImpl {
    constructor() {
        this.interviewRepository = datasource_1.AppDataSource.getRepository(interview_entity_1.InterviewEntity);
        this.interviewUserRepository = datasource_1.AppDataSource.getRepository(interview_user_entity_1.InterviewUserEntity);
        this.applicationRepository = datasource_1.AppDataSource.getRepository(application_entity_1.ApplicationEntity);
    }
    getScheduledInterviewsByProcessIds(interviewProcessIds) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!interviewProcessIds || interviewProcessIds.length === 0) {
                return [];
            }
            const interviews = yield this.interviewRepository
                .createQueryBuilder('interview')
                .leftJoinAndSelect('interview.interviewStatuses', 'status')
                .where('interview.interview_process_id IN (:...ids)', { ids: interviewProcessIds })
                .andWhere('status.status = :status', { status: 'Scheduled' })
                .getMany();
            return interviews;
        });
    }
    getInterviewCancellationInfo(interviewId) {
        return __awaiter(this, void 0, void 0, function* () {
            // Get interview details with status
            const interview = yield this.interviewRepository.findOne({
                where: { interview_id: interviewId },
                relations: ['interviewStatuses', 'interviewStatuses.application']
            });
            if (!interview)
                return null;
            // Get candidate information from application
            const scheduledStatus = interview.interviewStatuses.find(status => status.status === 'Scheduled');
            if (!scheduledStatus)
                return null;
            const application = yield this.applicationRepository.findOne({
                where: { application_id: scheduledStatus.application_id },
                relations: ['candidate']
            });
            if (!application || !application.candidate)
                return null;
            // Get interviewer information
            const interviewUsers = yield this.interviewUserRepository.find({
                where: { interview_id: interviewId },
                relations: ['user']
            });
            const interviewerEmails = interviewUsers
                .filter(iu => iu.user && iu.user.email)
                .map(iu => iu.user.email);
            const interviewerNames = interviewUsers
                .filter(iu => iu.user && iu.user.name)
                .map(iu => iu.user.name);
            return {
                interview_id: interviewId,
                candidate_email: application.candidate.email,
                candidate_name: application.candidate.name,
                interviewer_emails: interviewerEmails,
                interviewer_names: interviewerNames,
                interview_date: interview.date,
                time_slot: interview.time_slot,
                meeting_URL: interview.meeting_URL
            };
        });
    }
    getBulkInterviewCancellationInfo(interviewIds) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!interviewIds || interviewIds.length === 0) {
                return [];
            }
            const cancellationInfos = [];
            for (const interviewId of interviewIds) {
                const info = yield this.getInterviewCancellationInfo(interviewId);
                if (info) {
                    cancellationInfos.push(info);
                }
            }
            return cancellationInfos;
        });
    }
    cancelInterview(interviewId) {
        return __awaiter(this, void 0, void 0, function* () {
            const queryRunner = datasource_1.AppDataSource.createQueryRunner();
            yield queryRunner.connect();
            yield queryRunner.startTransaction();
            try {
                // Update all interview statuses for this interview
                yield queryRunner.manager
                    .createQueryBuilder()
                    .update(interview_status_entity_1.InterviewStatusEntity)
                    .set({ status: 'Canceled' })
                    .where('interview_id = :id', { id: interviewId })
                    .andWhere('status = :status', { status: 'Scheduled' })
                    .execute();
                yield queryRunner.commitTransaction();
            }
            catch (error) {
                yield queryRunner.rollbackTransaction();
                throw error;
            }
            finally {
                yield queryRunner.release();
            }
        });
    }
    cancelInterviews(interviewIds) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!interviewIds || interviewIds.length === 0) {
                return;
            }
            const queryRunner = datasource_1.AppDataSource.createQueryRunner();
            yield queryRunner.connect();
            yield queryRunner.startTransaction();
            try {
                // Update all interview statuses for these interviews
                yield queryRunner.manager
                    .createQueryBuilder()
                    .update(interview_status_entity_1.InterviewStatusEntity)
                    .set({ status: 'Canceled' })
                    .where('interview_id IN (:...ids)', { ids: interviewIds })
                    .andWhere('status = :status', { status: 'Scheduled' })
                    .execute();
                yield queryRunner.commitTransaction();
            }
            catch (error) {
                yield queryRunner.rollbackTransaction();
                throw error;
            }
            finally {
                yield queryRunner.release();
            }
        });
    }
    // Delete interviews by their process IDs
    deleteInterviewsByProcessIds(interview_process_id) {
        var _a;
        return __awaiter(this, void 0, void 0, function* () {
            if (!interview_process_id || interview_process_id.length === 0) {
                return false;
            }
            const deleteResult = yield this.interviewRepository.delete({ interview_process_id: (0, typeorm_1.In)(interview_process_id) });
            return ((_a = deleteResult.affected) !== null && _a !== void 0 ? _a : 0) > 0;
        });
    }
}
exports.InterviewRepositoryImpl = InterviewRepositoryImpl;
