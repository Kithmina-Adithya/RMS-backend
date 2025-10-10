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
exports.InterviewProcessRepositoryImpl = void 0;
const datasource_1 = require("../../../infrastructure/connection/datasource");
const interview_process_entity_1 = require("../../../infrastructure/entities/interview-process-entity");
class InterviewProcessRepositoryImpl {
    constructor() {
        this.interviewProcessRepository = datasource_1.AppDataSource.getRepository(interview_process_entity_1.InterviewProcessEntity);
    }
    create(name, vacancyId) {
        return __awaiter(this, void 0, void 0, function* () {
            const entity = this.interviewProcessRepository.create({
                name,
                vacancy_id: vacancyId
            });
            const savedEntity = yield this.interviewProcessRepository.save(entity);
            return {
                interview_process_id: savedEntity.interview_process_id,
                name: savedEntity.name,
                vacancy_id: savedEntity.vacancy_id,
                created_at: savedEntity.created_at,
                updated_at: savedEntity.updated_at
            };
        });
    }
    deleteInterviewProcessesByVacancyId(vacancyId) {
        var _a;
        return __awaiter(this, void 0, void 0, function* () {
            const deleteResult = yield this.interviewProcessRepository.delete({ vacancy_id: vacancyId });
            if (deleteResult.affected !== undefined && deleteResult.affected === 0) {
                return false; // No records deleted
            }
            return ((_a = deleteResult.affected) !== null && _a !== void 0 ? _a : 0) > 0;
        });
    }
}
exports.InterviewProcessRepositoryImpl = InterviewProcessRepositoryImpl;
