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
exports.VacancyRepositoryImpl = void 0;
const vacancy_entity_1 = require("../../../infrastructure/entities/vacancy-entity");
const datasource_1 = require("../../../infrastructure/connection/datasource");
const selectors_entity_1 = require("../../../infrastructure/entities/selectors-entity");
const interview_process_entity_1 = require("../../../infrastructure/entities/interview-process-entity");
class VacancyRepositoryImpl {
    constructor() {
        this.vacancyRepository = datasource_1.AppDataSource.getRepository(vacancy_entity_1.VacancyEntity);
        this.selectorRepository = datasource_1.AppDataSource.getRepository(selectors_entity_1.SelectorEntity);
        this.interviewProcessRepository = datasource_1.AppDataSource.getRepository(interview_process_entity_1.InterviewProcessEntity);
    }
    // get details of all vacancies for vacancy cards
    getAllVacancyDetails() {
        return __awaiter(this, void 0, void 0, function* () {
            const vacancies = yield this.vacancyRepository.find({
                relations: ['jobProfile', 'jobProfile.department'],
                order: { created_at: 'DESC' }
            });
            return vacancies.map(vacancy => {
                var _a, _b, _c;
                return ({
                    vacancy_id: vacancy.vacancy_id,
                    job_profile_id: vacancy.job_profile_id,
                    job_profile_title: ((_a = vacancy.jobProfile) === null || _a === void 0 ? void 0 : _a.job_profile_title) || '',
                    department_name: ((_c = (_b = vacancy.jobProfile) === null || _b === void 0 ? void 0 : _b.department) === null || _c === void 0 ? void 0 : _c.department_name) || '',
                    count: vacancy.count,
                    start_date: vacancy.start_date,
                    end_date: vacancy.end_date,
                    status: vacancy.status
                });
            });
        });
    }
    // get selector ids by vacancy id
    getSelectorIdsByVacancyId(vacancyId) {
        return __awaiter(this, void 0, void 0, function* () {
            const selectors = yield this.selectorRepository.find({
                where: { vacancy_id: vacancyId }
            });
            return selectors.map(s => s.userId);
        });
    }
    // get vacancies by department id for vacancy cards
    getVacanciesByDepartmentId(departmentId) {
        return __awaiter(this, void 0, void 0, function* () {
            const vacancies = yield this.vacancyRepository.find({
                relations: ['jobProfile', 'jobProfile.department'],
                where: { jobProfile: { department: { department_id: departmentId } } },
                order: { created_at: 'DESC' }
            });
            return vacancies.map(vacancy => {
                var _a, _b, _c;
                return ({
                    vacancy_id: vacancy.vacancy_id,
                    job_profile_id: vacancy.job_profile_id,
                    job_profile_title: ((_a = vacancy.jobProfile) === null || _a === void 0 ? void 0 : _a.job_profile_title) || '',
                    department_name: ((_c = (_b = vacancy.jobProfile) === null || _b === void 0 ? void 0 : _b.department) === null || _c === void 0 ? void 0 : _c.department_name) || '',
                    count: vacancy.count,
                    start_date: vacancy.start_date,
                    end_date: vacancy.end_date,
                    status: vacancy.status
                });
            });
        });
    }
    // find active vacancies by job profile id
    findActiveVacanciesByJobProfileId(jobProfileId) {
        return __awaiter(this, void 0, void 0, function* () {
            const vacancies = yield this.vacancyRepository.find({
                where: {
                    job_profile_id: jobProfileId,
                    status: process.env.ACTIVE_STATUS
                },
                relations: ['selectors', 'interviewProcesses']
            });
            return vacancies.map(vacancy => {
                var _a, _b;
                return ({
                    vacancy_id: vacancy.vacancy_id,
                    job_profile_id: vacancy.job_profile_id,
                    count: vacancy.count,
                    start_date: vacancy.start_date,
                    end_date: vacancy.end_date,
                    status: vacancy.status,
                    cv_selectors: ((_a = vacancy.selectors) === null || _a === void 0 ? void 0 : _a.map(s => s.userId)) || [],
                    interview_process: ((_b = vacancy.interviewProcesses) === null || _b === void 0 ? void 0 : _b.map(ip => ip.name)) || [],
                    created_at: vacancy.created_at,
                    updated_at: vacancy.updated_at
                });
            });
        });
    }
    // get vacancy details by id for vacancy card
    getVacancyById(vacancyId) {
        var _a, _b, _c, _d, _e;
        return __awaiter(this, void 0, void 0, function* () {
            // Add validation
            if (!vacancyId || isNaN(vacancyId) || vacancyId <= 0) {
                throw new Error(`Invalid vacancy ID: ${vacancyId}`);
            }
            const vacancy = yield this.vacancyRepository.findOne({
                where: { vacancy_id: vacancyId },
                relations: [
                    'jobProfile',
                    'jobProfile.department',
                    'jobProfile.users',
                    'selectors',
                    'selectors.user',
                    'interviewProcesses'
                ]
            });
            if (!vacancy) {
                return null;
            }
            // Get application count for this vacancy
            const applicationCount = yield datasource_1.AppDataSource
                .createQueryBuilder()
                .select('COUNT(DISTINCT a.application_id)', 'count')
                .from('application', 'a')
                .where('a.job_profile_id = :job_profile_id', { job_profile_id: vacancy.job_profile_id })
                .getRawOne();
            // Calculate maximum vacancy count
            // carder_amount - current_number of users with this job profile
            const carderAmount = ((_a = vacancy.jobProfile) === null || _a === void 0 ? void 0 : _a.carder_amount) || 0;
            const currentUsers = ((_c = (_b = vacancy.jobProfile) === null || _b === void 0 ? void 0 : _b.users) === null || _c === void 0 ? void 0 : _c.length) || 0;
            const maxVacancyCount = carderAmount - currentUsers;
            return {
                vacancy_id: vacancy.vacancy_id,
                job_profile_id: vacancy.job_profile_id,
                count: vacancy.count,
                start_date: vacancy.start_date,
                end_date: vacancy.end_date,
                status: vacancy.status,
                application_count: parseInt((applicationCount === null || applicationCount === void 0 ? void 0 : applicationCount.count) || '0'),
                max_vacancy_count: maxVacancyCount,
                selector_details: ((_d = vacancy.selectors) === null || _d === void 0 ? void 0 : _d.map(s => {
                    var _a;
                    return ({
                        id: s.userId,
                        name: ((_a = s.user) === null || _a === void 0 ? void 0 : _a.name) || ''
                    });
                })) || [],
                interview_process: ((_e = vacancy.interviewProcesses) === null || _e === void 0 ? void 0 : _e.map(ip => ip.name)) || [],
            };
        });
    }
    // get application ids by job profile id, status -> "Pending" only
    getApplicationIdsByJobProfileId(jobProfileId) {
        return __awaiter(this, void 0, void 0, function* () {
            const applications = yield datasource_1.AppDataSource
                .createQueryBuilder()
                .select('a.application_id', 'id')
                .from('application', 'a')
                .where('a.job_profile_id = :job_profile_id', { job_profile_id: jobProfileId })
                .andWhere('a.status = :status', { status: 'Pending' })
                .getRawMany();
            return applications.map(app => app.id);
        });
    }
    // get interview process by vacancy id
    getInterviewProcessById(vacancyId) {
        return __awaiter(this, void 0, void 0, function* () {
            const vacancy = yield this.vacancyRepository.findOne({
                where: { vacancy_id: vacancyId },
                relations: ['interviewProcesses']
            });
            return (vacancy === null || vacancy === void 0 ? void 0 : vacancy.interviewProcesses.map(ip => ({
                interview_process_id: ip.interview_process_id,
                name: ip.name
            }))) || [];
        });
    }
    createVacancy(vacancyData) {
        return __awaiter(this, void 0, void 0, function* () {
            const queryRunner = datasource_1.AppDataSource.createQueryRunner();
            yield queryRunner.connect();
            yield queryRunner.startTransaction();
            try {
                // Create the vacancy entity
                const vacancyEntity = this.vacancyRepository.create({
                    job_profile_id: vacancyData.job_profile_id,
                    start_date: vacancyData.start_date,
                    end_date: vacancyData.end_date,
                    count: vacancyData.count,
                    status: vacancyData.status
                });
                // Save the vacancy
                const savedVacancy = yield queryRunner.manager.save(vacancy_entity_1.VacancyEntity, vacancyEntity);
                // Create selectors if provided
                if (vacancyData.cv_selectors && vacancyData.cv_selectors.length > 0) {
                    const selectorEntities = vacancyData.cv_selectors.map(userId => this.selectorRepository.create({
                        userId: userId,
                        vacancy_id: savedVacancy.vacancy_id
                    }));
                    yield queryRunner.manager.save(selectors_entity_1.SelectorEntity, selectorEntities);
                }
                // Create interview processes if provided
                if (vacancyData.interview_process && vacancyData.interview_process.length > 0) {
                    const interviewProcessEntities = vacancyData.interview_process.map(processName => this.interviewProcessRepository.create({
                        name: processName,
                        vacancy_id: savedVacancy.vacancy_id
                    }));
                    yield queryRunner.manager.save(interview_process_entity_1.InterviewProcessEntity, interviewProcessEntities);
                }
                yield queryRunner.commitTransaction();
                // Fetch the complete vacancy with relations
                const completeVacancy = yield this.vacancyRepository.findOne({
                    where: { vacancy_id: savedVacancy.vacancy_id },
                    relations: ['jobProfile', 'selectors', 'interviewProcesses']
                });
                if (!completeVacancy) {
                    throw new Error("Failed to retrieve created vacancy");
                }
                return {
                    vacancy_id: completeVacancy.vacancy_id,
                    job_profile_id: completeVacancy.job_profile_id,
                    start_date: completeVacancy.start_date,
                    end_date: completeVacancy.end_date,
                    count: completeVacancy.count,
                    status: completeVacancy.status,
                    cv_selectors: completeVacancy.selectors.map(s => s.userId),
                    interview_process: completeVacancy.interviewProcesses.map(ip => ip.name),
                    created_at: completeVacancy.created_at,
                    updated_at: completeVacancy.updated_at
                };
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
    // Update vacancy details
    updateVacancy(vacancyData) {
        var _a, _b, _c, _d, _e;
        return __awaiter(this, void 0, void 0, function* () {
            const queryRunner = datasource_1.AppDataSource.createQueryRunner();
            yield queryRunner.connect();
            yield queryRunner.startTransaction();
            try {
                // check if vacancy exists
                const existingVacancy = yield this.vacancyRepository.findOne({ where: { vacancy_id: vacancyData.vacancy_id } });
                if (!existingVacancy) {
                    throw new Error("Vacancy not found");
                }
                // update vacancy basic details
                const updateData = {};
                if (vacancyData.count !== undefined)
                    updateData.count = vacancyData.count;
                if (vacancyData.start_date !== undefined)
                    updateData.start_date = vacancyData.start_date;
                if (vacancyData.end_date !== undefined)
                    updateData.end_date = vacancyData.end_date;
                if (vacancyData.status !== undefined)
                    updateData.status = vacancyData.status;
                if (Object.keys(updateData).length > 0) {
                    yield queryRunner.manager.update(vacancy_entity_1.VacancyEntity, { vacancy_id: vacancyData.vacancy_id }, updateData);
                }
                // Handle selector updates
                if (vacancyData.added_selectors && vacancyData.added_selectors.length > 0) {
                    // Add new selectors
                    const newSelectors = vacancyData.added_selectors.map(userId => this.selectorRepository.create({
                        userId: userId,
                        vacancy_id: vacancyData.vacancy_id
                    }));
                    yield queryRunner.manager.save(selectors_entity_1.SelectorEntity, newSelectors);
                }
                // Reset interview process if provided
                if (vacancyData.interview_process && vacancyData.interview_process.length > 0) {
                    // Delete all existing interview processes for this vacancy
                    yield queryRunner.manager.delete(interview_process_entity_1.InterviewProcessEntity, {
                        vacancy_id: vacancyData.vacancy_id
                    });
                    // Create new interview processes
                    const newInterviewProcesses = vacancyData.interview_process.map(processName => this.interviewProcessRepository.create({
                        name: processName,
                        vacancy_id: vacancyData.vacancy_id
                    }));
                    yield queryRunner.manager.save(interview_process_entity_1.InterviewProcessEntity, newInterviewProcesses);
                }
                yield queryRunner.commitTransaction();
                // Fetch the updated vacancy with all relations
                const updatedVacancy = yield this.vacancyRepository.findOne({
                    where: { vacancy_id: vacancyData.vacancy_id },
                    relations: [
                        'jobProfile',
                        'jobProfile.department',
                        'jobProfile.users',
                        'selectors',
                        'selectors.user',
                        'interviewProcesses'
                    ]
                });
                if (!updatedVacancy) {
                    throw new Error("Failed to retrieve updated vacancy");
                }
                // Get application count for this vacancy
                const applicationCount = yield datasource_1.AppDataSource
                    .createQueryBuilder()
                    .select('COUNT(DISTINCT a.application_id)', 'count')
                    .from('application', 'a')
                    .where('a.job_profile_id = :job_profile_id', { job_profile_id: updatedVacancy.job_profile_id })
                    .getRawOne();
                // Calculate maximum vacancy count
                const carderAmount = ((_a = updatedVacancy.jobProfile) === null || _a === void 0 ? void 0 : _a.carder_amount) || 0;
                const currentUsers = ((_c = (_b = updatedVacancy.jobProfile) === null || _b === void 0 ? void 0 : _b.users) === null || _c === void 0 ? void 0 : _c.length) || 0;
                const maxVacancyCount = carderAmount - currentUsers;
                return {
                    vacancy_id: updatedVacancy.vacancy_id,
                    job_profile_id: updatedVacancy.job_profile_id,
                    count: updatedVacancy.count,
                    start_date: updatedVacancy.start_date,
                    end_date: updatedVacancy.end_date,
                    status: updatedVacancy.status,
                    application_count: parseInt((applicationCount === null || applicationCount === void 0 ? void 0 : applicationCount.count) || '0'),
                    max_vacancy_count: maxVacancyCount,
                    selector_details: ((_d = updatedVacancy.selectors) === null || _d === void 0 ? void 0 : _d.map(s => {
                        var _a;
                        return ({
                            id: s.userId,
                            name: ((_a = s.user) === null || _a === void 0 ? void 0 : _a.name) || ''
                        });
                    })) || [],
                    interview_process: ((_e = updatedVacancy.interviewProcesses) === null || _e === void 0 ? void 0 : _e.map(ip => ip.name)) || [],
                    created_at: updatedVacancy.created_at,
                    updated_at: updatedVacancy.updated_at
                };
            }
            catch (error) {
                yield queryRunner.rollbackTransaction();
                console.error("Error updating vacancy:", error);
                throw error;
            }
            finally {
                yield queryRunner.release();
            }
        });
    }
    // Assign selectors to applications for a vacancy
    assignSelectorsToApplications(vacancyData) {
        return __awaiter(this, void 0, void 0, function* () {
            const queryRunner = datasource_1.AppDataSource.createQueryRunner();
            yield queryRunner.connect();
            yield queryRunner.startTransaction();
            try {
                // First, get all application IDs for this vacancy's job_profile
                const allApplicationIds = yield this.getApplicationIdsByJobProfileId((yield this.getVacancyById(vacancyData.vacancy_id)).job_profile_id);
                // Clear selector_id for all applications of this vacancy (set to NULL)
                if (allApplicationIds.length > 0) {
                    yield queryRunner.manager
                        .createQueryBuilder()
                        .update('application')
                        .set({ selector_id: null })
                        .where('application_id IN (:...ids)', { ids: allApplicationIds })
                        .execute();
                }
                // Update selector_id for each assigned application
                for (const assignment of vacancyData.selector_assignments) {
                    if (assignment.application_ids.length > 0) {
                        yield queryRunner.manager
                            .createQueryBuilder()
                            .update('application')
                            .set({ selector_id: assignment.selector_id })
                            .where('application_id IN (:...ids)', { ids: assignment.application_ids })
                            .execute();
                    }
                }
                yield queryRunner.commitTransaction();
                // Fetch the updated vacancy with all relations
                const updatedVacancy = yield this.getVacancyById(vacancyData.vacancy_id);
                if (!updatedVacancy) {
                    throw new Error("Failed to retrieve vacancy after assigning selectors");
                }
                return updatedVacancy;
            }
            catch (error) {
                yield queryRunner.rollbackTransaction();
                console.error("Error assigning selectors to applications:", error);
                throw error;
            }
            finally {
                yield queryRunner.release();
            }
        });
    }
    // update vacancy status where start date is today or in the past
    updateVacancyStatusesToActive() {
        return __awaiter(this, void 0, void 0, function* () {
            const queryRunner = datasource_1.AppDataSource.createQueryRunner();
            yield queryRunner.connect();
            yield queryRunner.startTransaction();
            try {
                const today = new Date();
                today.setHours(0, 0, 0, 0); // Set to beginning of day
                // Find all vacancies
                const result = yield queryRunner.manager
                    .createQueryBuilder()
                    .update(vacancy_entity_1.VacancyEntity)
                    .set({
                    status: process.env.ACTIVE_STATUS,
                    updated_at: new Date()
                })
                    .where('start_date <= :today', { today })
                    .andWhere('status != :status', { status: process.env.ACTIVE_STATUS })
                    .andWhere('(end_date >= :today OR end_date IS NULL)', { today })
                    .execute();
                yield queryRunner.commitTransaction();
                return result.affected || 0;
            }
            catch (error) {
                yield queryRunner.rollbackTransaction();
                console.error('Error updating vacancy statuses to Active:', error);
                throw error;
            }
            finally {
                yield queryRunner.release();
            }
        });
    }
    // Close expired vacancies where end date has passed
    closeExpiredVacancies() {
        return __awaiter(this, void 0, void 0, function* () {
            const queryRunner = datasource_1.AppDataSource.createQueryRunner();
            yield queryRunner.connect();
            yield queryRunner.startTransaction();
            try {
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                const result = yield queryRunner.manager
                    .createQueryBuilder()
                    .update(vacancy_entity_1.VacancyEntity)
                    .set({
                    status: 'Closed',
                    updated_at: new Date()
                })
                    .where('end_date < :today', { today })
                    .andWhere('status != :status', { status: 'Closed' })
                    .andWhere('status = :activeStatus', { activeStatus: process.env.ACTIVE_STATUS })
                    .execute();
                yield queryRunner.commitTransaction();
                return result.affected || 0;
            }
            catch (error) {
                yield queryRunner.rollbackTransaction();
                console.error('Error closing expired vacancies:', error);
                throw error;
            }
            finally {
                yield queryRunner.release();
            }
        });
    }
    // Get upcoming vacancies 
    getUpcomingVacancies(daysAhead) {
        return __awaiter(this, void 0, void 0, function* () {
            const today = new Date();
            const todayUTC = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0, 0));
            const futureDate = new Date(todayUTC);
            futureDate.setUTCDate(futureDate.getUTCDate() + daysAhead);
            const vacancies = yield this.vacancyRepository
                .createQueryBuilder('vacancy')
                .leftJoinAndSelect('vacancy.jobProfile', 'jobProfile')
                .leftJoinAndSelect('jobProfile.department', 'department')
                .where('vacancy.start_date >= :today', { today: todayUTC })
                .andWhere('vacancy.start_date <= :futureDate', { futureDate })
                .orderBy('vacancy.start_date', 'ASC')
                .getMany();
            return vacancies.map(vacancy => {
                var _a, _b, _c;
                return ({
                    vacancy_id: vacancy.vacancy_id,
                    job_profile_id: vacancy.job_profile_id,
                    job_profile_title: ((_a = vacancy.jobProfile) === null || _a === void 0 ? void 0 : _a.job_profile_title) || '',
                    department_name: ((_c = (_b = vacancy.jobProfile) === null || _b === void 0 ? void 0 : _b.department) === null || _c === void 0 ? void 0 : _c.department_name) || '',
                    count: vacancy.count,
                    start_date: vacancy.start_date,
                    end_date: vacancy.end_date,
                    status: vacancy.status
                });
            });
        });
    }
    // Delete upcoming vacancy by id
    deleteVacancy(vacancyId) {
        var _a;
        return __awaiter(this, void 0, void 0, function* () {
            const deletedVacancy = yield this.vacancyRepository.findOne({
                where: { vacancy_id: vacancyId },
                relations: ['jobProfile', 'jobProfile.department']
            });
            if (!deletedVacancy) {
                throw new Error(`Vacancy with ID ${vacancyId} not found`);
            }
            const result = yield this.vacancyRepository.delete(deletedVacancy.vacancy_id);
            return ((_a = result.affected) !== null && _a !== void 0 ? _a : 0) > 0;
        });
    }
}
exports.VacancyRepositoryImpl = VacancyRepositoryImpl;
