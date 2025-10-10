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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const success_codes_1 = __importDefault(require("../../config/success.codes"));
const get_all_vacancy_details_1 = require("../../domain/use-cases/vacancy_use_cases/get-all-vacancy-details");
const vacancy_data_source_1 = require("../../data/data-sources/postgresql/vacancy-data-source");
const validation_middleware_1 = require("../middlewares/validation.middleware");
const Vacancy_1 = require("../../validations/Vacancy");
const create_vacancy_1 = require("../../domain/use-cases/vacancy_use_cases/create-vacancy");
const user_repository_1 = require("../../domain/repositories/user-repository");
const user_data_source_1 = require("../../data/data-sources/postgresql/user-data-source");
const datasource_1 = require("../../infrastructure/connection/datasource");
const user_entity_1 = require("../../infrastructure/entities/user-entity");
const job_profile_data_source_1 = require("../../data/data-sources/postgresql/job-profile-data-source");
const activity_log_service_1 = require("../../domain/services/Activity_Logs/activity-log-service");
const activity_log_repository_1 = require("../../domain/repositories/activity-log-repository");
const activity_log_data_source_1 = require("../../data/data-sources/postgresql/activity-log-data-source");
const activity_log_entity_1 = require("../../infrastructure/entities/activity-log-entity");
const error_messages_1 = require("../../config/error.messages");
const update_vacancy_1 = require("../../domain/use-cases/vacancy_use_cases/update-vacancy");
const remove_vacancy_1 = require("../../domain/use-cases/vacancy_use_cases/remove-vacancy");
const nodemailer_email_provider_1 = require("../../infrastructure/services/nodemailer-email-provider");
const interview_email_service_1 = require("../../domain/services/Email/interview-email-service");
const interview_data_source_1 = require("../../data/data-sources/postgresql/interview-data-source");
const assign_selectors_1 = require("../../domain/use-cases/vacancy_use_cases/assign-selectors");
const application_data_source_1 = require("../../data/data-sources/postgresql/application-data-source");
const vacancySchedular_1 = require("../../domain/services/Scheduler/vacancySchedular");
const winston_1 = __importDefault(require("winston"));
const delete_vacancy_1 = require("../../domain/use-cases/vacancy_use_cases/delete-vacancy");
const selector_data_source_1 = require("../../data/data-sources/postgresql/selector-data-source");
const interview_process_data_source_1 = require("../../data/data-sources/postgresql/interview-process-data-source");
const Application_distribution_service_1 = require("../../infrastructure/services/Application-distribution-service");
function VacancyRouter() {
    const vacancyRouter = express_1.default.Router();
    // Vacancy injection
    const vacancyRepository = new vacancy_data_source_1.VacancyRepositoryImpl();
    // User injection
    const userRepository = datasource_1.AppDataSource.getRepository(user_entity_1.UserEntity);
    const userDataSource = new user_data_source_1.PostgreSQLUserDataSource(userRepository);
    const userRepositoryImpl = new user_repository_1.UserRepositoryImpl(userDataSource);
    // Activity Log setup
    const activityLogRepository = datasource_1.AppDataSource.getRepository(activity_log_entity_1.ActivityLogEntity);
    const activityLogDataSource = new activity_log_data_source_1.ActivityLogDataSourceImpl(activityLogRepository);
    const activityLogRepositoryImpl = new activity_log_repository_1.ActivityLogRepositoryImpl(activityLogDataSource);
    const activityLogService = new activity_log_service_1.ActivityLogService(activityLogRepositoryImpl);
    // Email service setup
    const emailProvider = new nodemailer_email_provider_1.NodemailerEmailProvider();
    const interviewEmailService = new interview_email_service_1.InterviewEmailService(emailProvider);
    // Interview injection
    const interviewRepositoryImpl = new interview_data_source_1.InterviewRepositoryImpl();
    // Job Profile injection
    const jobProfileRepository = new job_profile_data_source_1.JobProfileRepositoryImpl();
    // Application injection
    const applicationRepository = new application_data_source_1.ApplicationRepositoryImpl();
    // Selector injection
    const selectorRepositoryImpl = new selector_data_source_1.SelectorRepositoryImpl();
    // Interview Process injection
    const interviewProcessRepositoryImpl = new interview_process_data_source_1.InterviewProcessRepositoryImpl();
    // Application Assignment service
    const applicationDistributionService = new Application_distribution_service_1.ApplicationDistributionService(applicationRepository, selectorRepositoryImpl, vacancyRepository);
    const createVacancyUseCase = new create_vacancy_1.CreateVacancy(vacancyRepository, userRepositoryImpl, jobProfileRepository, activityLogService, selectorRepositoryImpl, applicationDistributionService);
    const updateVacancyUseCase = new update_vacancy_1.UpdateVacancy(vacancyRepository, userRepositoryImpl, jobProfileRepository, activityLogService, selectorRepositoryImpl);
    const removeVacancyUseCase = new remove_vacancy_1.RemoveVacancy(vacancyRepository, userRepositoryImpl, interviewRepositoryImpl, interviewEmailService, activityLogService);
    const deleteUpcomingVacancyUseCase = new delete_vacancy_1.DeleteUpcomingVacancy(vacancyRepository, userRepositoryImpl, interviewRepositoryImpl, selectorRepositoryImpl, interviewProcessRepositoryImpl, interviewEmailService, activityLogService);
    const assignApplicationsToSelectorsUseCase = new assign_selectors_1.AssignApplicationsToSelectors(vacancyRepository, userRepositoryImpl, activityLogService);
    const logger = winston_1.default.createLogger({
        level: 'info',
        format: winston_1.default.format.json(),
        transports: [
            new winston_1.default.transports.Console(),
            new winston_1.default.transports.File({ filename: 'vacancy-scheduler.log' })
        ]
    });
    const vacancySchedulerService = new vacancySchedular_1.VacancySchedulerService(logger, vacancyRepository, userRepositoryImpl);
    vacancyRouter.get('/cards', (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const useCase = new get_all_vacancy_details_1.GetAllVacancyCardsUseCase(vacancyRepository);
            const vacancyCards = yield useCase.execute();
            res.status(200).json({
                success: true,
                message: success_codes_1.default.SUCCESSFULLY_DATA_RETRIVED,
                data: vacancyCards
            });
        }
        catch (error) {
            console.error("Error fetching vacancy cards:", error);
            res.status(500).json({
                success: false,
                message: success_codes_1.default.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    }));
    vacancyRouter.get('/:id', (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const vacancyId = parseInt(req.params.id);
            const useCase = new get_all_vacancy_details_1.GetVacancyByIdUseCase(vacancyRepository);
            const vacancyDetails = yield useCase.execute(vacancyId);
            if (!vacancyDetails) {
                return res.status(404).json({
                    success: false,
                    message: error_messages_1.ErrorMessages.E8
                });
            }
            res.status(200).json({
                success: true,
                message: success_codes_1.default.SUCCESSFULLY_DATA_RETRIVED,
                data: vacancyDetails
            });
        }
        catch (error) {
            console.error("Error fetching vacancy cards:", error);
            res.status(500).json({
                success: false,
                message: success_codes_1.default.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    }));
    vacancyRouter.get('/department/:departmentId', (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const departmentId = parseInt(req.params.departmentId);
            const vacancies = yield new get_all_vacancy_details_1.GetVacancyByDepartmentIdUseCase(vacancyRepository).execute(departmentId);
            res.status(200).json({
                success: true,
                message: success_codes_1.default.SUCCESSFULLY_DATA_RETRIVED,
                data: vacancies
            });
        }
        catch (error) {
            console.error("Error fetching vacancy cards by department:", error);
            res.status(500).json({
                success: false,
                message: success_codes_1.default.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    }));
    vacancyRouter.post("/create", (0, validation_middleware_1.validationMiddleware)(Vacancy_1.createVacancyValidation), (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const vacancies = yield createVacancyUseCase.execute(req.body);
            res.status(200).json({
                success: true,
                message: success_codes_1.default.SUCCESSFULLY_DATA_ADDED,
                data: vacancies
            });
        }
        catch (error) {
            console.error("Error creating vacancy:", error);
            res.status(500).json({
                success: false,
                message: success_codes_1.default.FAILD_TO_CREATE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    }));
    vacancyRouter.put('/update', (0, validation_middleware_1.validationMiddleware)(Vacancy_1.updateVacancyValidation), (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const vacancy = yield updateVacancyUseCase.execute(req.body);
            res.status(200).json({
                success: true,
                message: "Successfully updated vacancy",
                data: vacancy
            });
        }
        catch (error) {
            console.error("Error updating vacancy:", error);
            res.status(500).json({
                success: false,
                message: success_codes_1.default.FAILD_TO_UPDATE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    }));
    vacancyRouter.put('/remove', (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const vacancy = yield removeVacancyUseCase.execute(req.body);
            res.status(200).json({
                success: true,
                message: "Successfully removed vacancy",
                data: vacancy
            });
        }
        catch (error) {
            console.error("Error removing vacancy:", error);
            res.status(500).json({
                success: false,
                message: success_codes_1.default.FAILD_TO_DELETE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    }));
    // Delete upcoming vacancies
    vacancyRouter.put('/delete', (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const vacancy = yield deleteUpcomingVacancyUseCase.execute(req.body);
            res.status(200).json({
                success: true,
                message: "Successfully deleted upcoming vacancy",
                data: vacancy
            });
        }
        catch (error) {
            console.error("Error deleting upcoming vacancy:", error);
            res.status(500).json({
                success: false,
                message: success_codes_1.default.FAILD_TO_DELETE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    }));
    // Assign applications to selectors
    vacancyRouter.post('/assign', (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const vacancy = yield assignApplicationsToSelectorsUseCase.execute(req.body);
            res.status(200).json({
                success: true,
                message: "Successfully assigned applications to selectors",
                data: vacancy
            });
        }
        catch (error) {
            console.error("Error assigning applications to selectors:", error);
            res.status(500).json({
                success: false,
                message: success_codes_1.default.FAILD_TO_ASSIGN_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    }));
    // Fetch selectors list
    vacancyRouter.get('/selectors/:id', (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const vacancy_id = parseInt(req.params.id);
            const selectors = new get_all_vacancy_details_1.GetSelectorsByVacancyIdUseCase(vacancyRepository, userRepositoryImpl);
            const selectorsList = yield selectors.execute(vacancy_id);
            res.status(200).json({
                success: true,
                message: success_codes_1.default.SUCCESSFULLY_DATA_RETRIVED,
                data: selectorsList
            });
        }
        catch (error) {
            console.error("Error fetching selectors:", error);
            res.status(500).json({
                success: false,
                message: success_codes_1.default.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    }));
    vacancyRouter.get('/applications/:id', (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const vacancyId = parseInt(req.params.id);
            const getApplicationIdsUseCase = new get_all_vacancy_details_1.GetApplicationIdsByVacancyIdUseCase(vacancyRepository, applicationRepository);
            const applicationIds = yield getApplicationIdsUseCase.execute(vacancyId);
            res.status(200).json({
                success: true,
                message: success_codes_1.default.SUCCESSFULLY_DATA_RETRIVED,
                data: applicationIds
            });
        }
        catch (error) {
            console.error("Error fetching applications:", error);
            res.status(500).json({
                success: false,
                message: success_codes_1.default.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    }));
    // Admin access to trigger vacancy status update
    vacancyRouter.post('/triggerVacancy', (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const performedById = parseInt(req.body.performedByUserId);
            console.log("Trigger requested by user ID:", req.body.performedByUserId);
            const vacancyResults = yield vacancySchedulerService.manualTrigger(performedById);
            res.status(200).json({
                success: true,
                message: "Vacancy status update triggered",
                data: vacancyResults
            });
        }
        catch (error) {
            console.error("Error triggering vacancy status update:", error);
            res.status(500).json({
                success: false,
                message: success_codes_1.default.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    }));
    // Get upcoming vacancies 7 days ahead by default
    vacancyRouter.get('/upcoming/new', (req, res) => __awaiter(this, void 0, void 0, function* () {
        try {
            const daysAhead = parseInt(req.query.days) || 7;
            const upcomingVacancies = yield vacancySchedulerService.getUpcomingVacancies(daysAhead);
            res.status(200).json({
                success: true,
                message: success_codes_1.default.SUCCESSFULLY_DATA_RETRIVED,
                data: upcomingVacancies
            });
        }
        catch (error) {
            console.error("Error fetching upcoming vacancies:", error);
            res.status(500).json({
                success: false,
                message: success_codes_1.default.FAILD_TO_RETRIVE_DATA,
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    }));
    return vacancyRouter;
}
exports.default = VacancyRouter;
