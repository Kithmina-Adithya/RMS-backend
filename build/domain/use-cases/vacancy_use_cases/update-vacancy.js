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
exports.UpdateVacancy = void 0;
const error_codes_1 = require("../../../config/error.codes");
const error_messages_1 = require("../../../config/error.messages");
const error_types_1 = require("../../../config/error.types");
const Errors_1 = require("../../../utils/Errors");
const activity_log_actions_1 = require("../../constants/activity-log-actions");
class UpdateVacancy {
    constructor(vacancyRepository, userRepository, jobProfileRepository, activityLogService, selectorRepository) {
        this.vacancyRepository = vacancyRepository;
        this.userRepository = userRepository;
        this.jobProfileRepository = jobProfileRepository;
        this.selectorRepository = selectorRepository;
        this.activityLogService = activityLogService;
    }
    execute(vacancyData) {
        return __awaiter(this, void 0, void 0, function* () {
            // Basic validation
            if (!vacancyData.job_profile_id || !vacancyData.performedByUserId) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E13, error_messages_1.ErrorMessages.E13, true, error_types_1.ErrorTypes.DATA);
            }
            // needed to check the vacancy exists
            const vacancy = yield this.vacancyRepository.getVacancyById(vacancyData.vacancy_id);
            if (!vacancy) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E8, ("Vacancy with ID " + vacancyData.vacancy_id + " not found."), // Vacancy not found
                true, error_types_1.ErrorTypes.DATA);
            }
            // if start date and end date are provided, check the date validation,
            if (vacancyData.start_date && vacancyData.end_date) {
                // check the date validation (cannot be past date, end date should be after start date)
                const currentDate = new Date();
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
            if (vacancyData.count && vacancyData.count > maxVacancyCount) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E13, ("The maximum vacancy count is " + maxVacancyCount + ". Please provide a valid number of vacancy count."), // Invalid Request Body
                true, error_types_1.ErrorTypes.DATA);
            }
            // check if the added_selectors are valid users and not already assigned
            if (vacancyData.added_selectors && vacancyData.added_selectors.length > 0) {
                const currentSelectors = yield this.selectorRepository.findByVacancyId(vacancyData.vacancy_id);
                // Validate all selectors first
                for (const selectorId of vacancyData.added_selectors) {
                    const selector = yield this.userRepository.findById(selectorId);
                    if (!selector) {
                        throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E22, ("User with ID " + selectorId + " not found."), true, error_types_1.ErrorTypes.DATA);
                    }
                    // Check if selector is already assigned to this vacancy
                    const isAlreadyAssigned = currentSelectors.find(s => s.userId === selectorId);
                    if (isAlreadyAssigned) {
                        throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E23, ("User with ID " + selectorId + " is already assigned as a selector for this vacancy."), true, error_types_1.ErrorTypes.DATA);
                    }
                }
            }
            // check if the removed_selectors are in the selectors of the vacancy
            if (vacancyData.removed_selectors && vacancyData.removed_selectors.length > 0) {
                const currentSelectors = yield this.selectorRepository.findByVacancyId(vacancyData.vacancy_id);
                console.log("Current Selectors: ", currentSelectors);
                // Validate all selectors first before removing
                for (const selectorId of vacancyData.removed_selectors) {
                    const isCurrentSelector = currentSelectors.find(s => s.userId === selectorId);
                    if (!isCurrentSelector) {
                        throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E22, ("User with ID " + selectorId + " is not a current selector."), true, error_types_1.ErrorTypes.DATA);
                    }
                }
                // After validation, remove all selectors at once
                const removed = yield this.selectorRepository.removeSelectorsFromVacancy(vacancyData.vacancy_id, vacancyData.removed_selectors);
                if (!removed) {
                    throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E23, ("Failed to remove selectors from vacancy."), true, error_types_1.ErrorTypes.DATA);
                }
            }
            try {
                const Vacancy = yield this.vacancyRepository.updateVacancy(vacancyData);
                // log activity
                yield this.activityLogService.logVacancyAction(vacancyData.performedByUserId, Vacancy.vacancy_id, activity_log_actions_1.ACTIVITY_LOG_ACTIONS.UPDATE_VACANCY, `Updated vacancy for Job Profile ID: ${vacancyData.job_profile_id} with count: ${vacancyData.count}`);
                return Vacancy;
            }
            catch (error) {
                // Log activity
                yield this.activityLogService.logVacancyAction(vacancyData.performedByUserId, 0, activity_log_actions_1.ACTIVITY_LOG_ACTIONS.UPDATE_VACANCY, `Failed to update vacancy for Job Profile ID: ${vacancyData.job_profile_id}`);
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E4, error_messages_1.ErrorMessages.E4, true, error_types_1.ErrorTypes.DATA);
            }
        });
    }
}
exports.UpdateVacancy = UpdateVacancy;
