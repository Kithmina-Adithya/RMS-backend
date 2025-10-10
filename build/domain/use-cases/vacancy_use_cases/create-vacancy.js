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
exports.CreateVacancy = void 0;
const Errors_1 = require("../../../utils/Errors");
const error_codes_1 = require("../../../config/error.codes");
const error_messages_1 = require("../../../config/error.messages");
const error_types_1 = require("../../../config/error.types");
const activity_log_actions_1 = require("../../constants/activity-log-actions");
class CreateVacancy {
    constructor(vacancyRepository, userRepository, jobProfileRepository, activityLogService, selectorRepository, applicationDistributionService) {
        this.vacancyRepository = vacancyRepository;
        this.userRepository = userRepository;
        this.jobProfileRepository = jobProfileRepository;
        this.activityLogService = activityLogService;
        this.selectorRepository = selectorRepository;
        this.applicationDistributionService = applicationDistributionService;
    }
    execute(vacancyData) {
        return __awaiter(this, void 0, void 0, function* () {
            // Basic validation
            if (!vacancyData.job_profile_id || !vacancyData.count || !vacancyData.start_date || !vacancyData.end_date || !vacancyData.performedByUserId) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E13, error_messages_1.ErrorMessages.E13, true, error_types_1.ErrorTypes.DATA);
            }
            // check the date validation (cannot be past date, end date should be after start date)
            const currentDate = new Date();
            // convert start_date and end_date to Date object
            vacancyData.start_date = new Date(vacancyData.start_date);
            vacancyData.end_date = new Date(vacancyData.end_date);
            if (vacancyData.start_date < currentDate) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E20, error_messages_1.ErrorMessages.E20, // Date cannot be in the past
                true, error_types_1.ErrorTypes.DATA);
            }
            // if start date in future set status --> "Upcoming", if not "Active"
            if (vacancyData.start_date > currentDate) {
                vacancyData.status = "Upcoming";
            }
            else {
                vacancyData.status = "Active";
            }
            if (vacancyData.end_date <= vacancyData.start_date) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E21, error_messages_1.ErrorMessages.E21, // End date should be after start date
                true, error_types_1.ErrorTypes.DATA);
            }
            // check if cv_selectors and interview_process are provided, if not assign empty array
            if (!vacancyData.cv_selectors) {
                vacancyData.cv_selectors = [];
            }
            if (!vacancyData.interview_process) {
                vacancyData.interview_process = [];
            }
            // check the performedByUserId is in the user repository
            const user = yield this.userRepository.findById(vacancyData.performedByUserId);
            if (!user) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E22, error_messages_1.ErrorMessages.E22, // User not found
                true, error_types_1.ErrorTypes.DATA);
            }
            // check the maximum vacancy count for the job profile
            const jobProfile = yield this.jobProfileRepository.findById(vacancyData.job_profile_id);
            if (!jobProfile) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E8, ("Job Profile " + error_messages_1.ErrorMessages.E8), // Data not found
                true, error_types_1.ErrorTypes.DATA);
            }
            // maxVacancyCount = jobProfile.carder_amount - jobProfile.no_of_users; if not "please provide valid number of vacancy count"
            const maxVacancyCount = (jobProfile.carder_amount || 0) - (jobProfile.no_of_users || 0);
            if (vacancyData.count > maxVacancyCount) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E13, ("The maximum vacancy count is " + maxVacancyCount + ". Please provide a valid number of vacancy count."), // Invalid Request Body
                true, error_types_1.ErrorTypes.DATA);
            }
            // Check if the cv selectors are valid users
            for (const selectorId of vacancyData.cv_selectors) {
                const selector = yield this.userRepository.findById(selectorId);
                if (!selector) {
                    throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E22, "The CV selector with ID " + selectorId + " is not a valid user.", true, error_types_1.ErrorTypes.DATA);
                }
            }
            // create vacancy in the database
            try {
                const newVacancy = yield this.vacancyRepository.createVacancy(vacancyData);
                // // Create selector entries for each CV selector
                // for(const selectorId of vacancyData.cv_selectors){
                //     await this.selectorRepository.create(selectorId, newVacancy.vacancy_id);
                // }
                // Distribute existing pending applications to selectors
                if (vacancyData.cv_selectors.length > 0) {
                    try {
                        const distributedCount = yield this.applicationDistributionService.distributeApplicationsToSelectors(newVacancy.vacancy_id, vacancyData.job_profile_id);
                        // Log distribution if applications were distributed
                        if (distributedCount > 0) {
                            yield this.activityLogService.logVacancyAction(vacancyData.performedByUserId, newVacancy.vacancy_id, activity_log_actions_1.ACTIVITY_LOG_ACTIONS.DISTRIBUTE_APPLICATIONS, `Distributed ${distributedCount} applications among ${vacancyData.cv_selectors.length} selectors`);
                        }
                    }
                    catch (distError) {
                        // Log the distribution error but don't fail the vacancy creation
                        console.error("Failed to distribute applications:", distError);
                        yield this.activityLogService.logVacancyAction(vacancyData.performedByUserId, newVacancy.vacancy_id, activity_log_actions_1.ACTIVITY_LOG_ACTIONS.DISTRIBUTE_APPLICATIONS, `Failed to distribute applications: ${distError}`);
                    }
                }
                // log activity
                yield this.activityLogService.logVacancyAction(vacancyData.performedByUserId, newVacancy.vacancy_id, activity_log_actions_1.ACTIVITY_LOG_ACTIONS.CREATE_VACANCY, `Created vacancy for Job Profile ID: ${vacancyData.job_profile_id} with count: ${vacancyData.count}`);
                return newVacancy;
            }
            catch (error) {
                // Log activity
                yield this.activityLogService.logVacancyAction(vacancyData.performedByUserId, 0, activity_log_actions_1.ACTIVITY_LOG_ACTIONS.CREATE_VACANCY, `Failed to create vacancy for Job Profile ID: ${vacancyData.job_profile_id}`);
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E4, error_messages_1.ErrorMessages.E4, true, error_types_1.ErrorTypes.DATA);
            }
        });
    }
}
exports.CreateVacancy = CreateVacancy;
