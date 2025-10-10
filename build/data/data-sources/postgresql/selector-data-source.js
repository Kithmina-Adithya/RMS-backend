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
exports.SelectorRepositoryImpl = void 0;
const datasource_1 = require("../../../infrastructure/connection/datasource");
const selectors_entity_1 = require("../../../infrastructure/entities/selectors-entity");
const typeorm_1 = require("typeorm");
class SelectorRepositoryImpl {
    constructor() {
        this.SelectorRepository = datasource_1.AppDataSource.getRepository(selectors_entity_1.SelectorEntity);
    }
    create(userId, vacancy_id) {
        return __awaiter(this, void 0, void 0, function* () {
            const entity = this.SelectorRepository.create({ userId, vacancy_id });
            const savedEntity = yield this.SelectorRepository.save(entity);
            return {
                id: savedEntity.id,
                userId: savedEntity.userId,
                vacancy_id: savedEntity.vacancy_id,
                created_at: savedEntity.created_at
            };
        });
    }
    deleteSelectorsByVacancyId(vacancyId) {
        var _a;
        return __awaiter(this, void 0, void 0, function* () {
            const deleteResult = yield this.SelectorRepository.delete({ vacancy_id: vacancyId });
            if (deleteResult.affected !== undefined && deleteResult.affected === 0) {
                return false; // No records deleted
            }
            return ((_a = deleteResult.affected) !== null && _a !== void 0 ? _a : 0) > 0;
        });
    }
    findByVacancyId(vacancyId) {
        return __awaiter(this, void 0, void 0, function* () {
            const selectors = yield this.SelectorRepository.find({ where: { vacancy_id: vacancyId } });
            return selectors.map(selector => ({
                id: selector.id,
                userId: selector.userId,
                vacancy_id: selector.vacancy_id,
                created_at: selector.created_at
            }));
        });
    }
    removeSelectorsFromVacancy(vacancyId, userIds) {
        var _a;
        return __awaiter(this, void 0, void 0, function* () {
            const queryRunner = datasource_1.AppDataSource.createQueryRunner();
            yield queryRunner.connect();
            yield queryRunner.startTransaction();
            try {
                // Check if any of these selectors have assigned applications with status other than "Pending"
                const selectorsWithNonPendingApplications = yield queryRunner.manager
                    .createQueryBuilder()
                    .select('DISTINCT a.selector_id')
                    .from('application', 'a')
                    .innerJoin('selectors', 's', 's.userId = a.selector_id')
                    .where('s.vacancy_id = :vacancyId', { vacancyId })
                    .andWhere('s.userId IN (:...userIds)', { userIds })
                    .andWhere('a.selector_id IS NOT NULL')
                    .andWhere('a.status != :status', { status: 'Pending' })
                    .getRawMany();
                // Unassign selectors from Pending applications
                yield queryRunner.manager
                    .createQueryBuilder()
                    .update('application')
                    .set({ selector_id: null })
                    .where('selector_id IN (:...userIds)', { userIds })
                    .andWhere('status = :status', { status: 'Pending' })
                    .execute();
                // Remove selectors from the selectors table
                const result = yield queryRunner.manager.delete(selectors_entity_1.SelectorEntity, {
                    vacancy_id: vacancyId,
                    userId: (0, typeorm_1.In)(userIds)
                });
                yield queryRunner.commitTransaction();
                return ((_a = result.affected) !== null && _a !== void 0 ? _a : 0) > 0;
            }
            catch (error) {
                yield queryRunner.rollbackTransaction();
                console.error("Error removing selectors:", error);
                throw error;
            }
            finally {
                yield queryRunner.release();
            }
        });
    }
}
exports.SelectorRepositoryImpl = SelectorRepositoryImpl;
