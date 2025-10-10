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
exports.ApplicationRepositoryImpl = void 0;
const datasource_1 = require("../../../infrastructure/connection/datasource");
const application_entity_1 = require("../../../infrastructure/entities/application-entity");
class ApplicationRepositoryImpl {
    constructor() {
        this.applicationRepository = datasource_1.AppDataSource.getRepository(application_entity_1.ApplicationEntity);
    }
    getApplicationDetailsByJobProfileId(jobProfileId) {
        return __awaiter(this, void 0, void 0, function* () {
            const applications = yield this.applicationRepository
                .createQueryBuilder("application")
                .leftJoinAndSelect("application.candidate", "candidate")
                .leftJoinAndSelect("application.selector", "selector")
                .where("application.job_profile_id = :jobProfileId", { jobProfileId })
                .andWhere("application.status = :status", { status: "Pending" })
                .getMany();
            // Map the results to match ApplicationInfo interface
            return applications.map(app => {
                var _a, _b, _c;
                return ({
                    application_id: app.application_id,
                    candidate_id: app.candidate_id,
                    candidate_name: app.candidate.name,
                    selector_id: (_a = app.selector_id) !== null && _a !== void 0 ? _a : 0,
                    selector_name: (_c = (_b = app.selector) === null || _b === void 0 ? void 0 : _b.name) !== null && _c !== void 0 ? _c : "", // handle case where selector might be null
                });
            });
        });
    }
    countApplicationsBySelector(selectorId) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.applicationRepository.count({ where: { selector_id: selectorId } });
        });
    }
    assignApplicationToSelector(applicationId, selectorId) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.applicationRepository.update({ application_id: applicationId }, { selector_id: selectorId })
                .then(result => result.affected !== undefined && result.affected > 0);
        });
    }
    countBySelector(selectorId) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.applicationRepository.count({ where: { selector_id: selectorId } });
        });
    }
}
exports.ApplicationRepositoryImpl = ApplicationRepositoryImpl;
