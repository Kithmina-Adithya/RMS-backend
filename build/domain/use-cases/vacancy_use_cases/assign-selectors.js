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
exports.AssignApplicationsToSelectors = void 0;
const error_codes_1 = require("../../../config/error.codes");
const error_messages_1 = require("../../../config/error.messages");
const error_types_1 = require("../../../config/error.types");
const Errors_1 = require("../../../utils/Errors");
const activity_log_actions_1 = require("../../constants/activity-log-actions");
class AssignApplicationsToSelectors {
    constructor(vacancyRepository, userRepository, activityLogService) {
        this.vacancyRepository = vacancyRepository;
        this.userRepository = userRepository;
        this.activityLogService = activityLogService;
    }
    execute(vacancyData) {
        return __awaiter(this, void 0, void 0, function* () {
            // Basic validation
            if (!vacancyData.vacancy_id || !vacancyData.selector_assignments || !vacancyData.performedByUserId) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E13, error_messages_1.ErrorMessages.E13, true, error_types_1.ErrorTypes.DATA);
            }
            // Validate selector_assignments array
            if (!Array.isArray(vacancyData.selector_assignments)) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E13, "selector_assignments must be an array", true, error_types_1.ErrorTypes.DATA);
            }
            // check if vacancy exists
            const existingVacancy = yield this.vacancyRepository.getVacancyById(vacancyData.vacancy_id);
            if (!existingVacancy) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E8, error_messages_1.ErrorMessages.E8, // Data not found
                true, error_types_1.ErrorTypes.DATA);
            }
            // check the performedByUserId is in the user repository
            const user = yield this.userRepository.findById(vacancyData.performedByUserId);
            if (!user) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E22, "Performed by user not found", true, error_types_1.ErrorTypes.DATA);
            }
            // Get valid application IDs for this vacancy
            const validApplicationIds = yield this.vacancyRepository.getApplicationIdsByJobProfileId(existingVacancy.job_profile_id);
            // Validate each selector assignment
            for (const assignment of vacancyData.selector_assignments) {
                // Validate selector exists
                const selector = yield this.userRepository.findById(assignment.selector_id);
                if (!selector) {
                    throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E22, `The CV selector with ID ${assignment.selector_id} is not a valid user.`, true, error_types_1.ErrorTypes.DATA);
                }
                // Validate application IDs
                if (!Array.isArray(assignment.application_ids)) {
                    throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E13, `Application IDs for selector ${assignment.selector_id} must be an array`, true, error_types_1.ErrorTypes.DATA);
                }
                for (const applicationId of assignment.application_ids) {
                    if (!validApplicationIds.includes(applicationId)) {
                        throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E22, `The application with ID ${applicationId} is not a valid application for this vacancy.`, true, error_types_1.ErrorTypes.DATA);
                    }
                }
            }
            // Assign selectors to applications in the database
            const updatedVacancy = yield this.vacancyRepository.assignSelectorsToApplications(vacancyData);
            // if update successful, log and if not then log and throw error
            if (updatedVacancy) {
                // log activity
                yield this.activityLogService.logVacancyAction(vacancyData.performedByUserId, vacancyData.vacancy_id, activity_log_actions_1.ACTIVITY_LOG_ACTIONS.ASSIGNED_SELECTORS, "Assigned selectors to applications");
            }
            else {
                // log activity 
                yield this.activityLogService.logVacancyAction(vacancyData.performedByUserId, vacancyData.vacancy_id, activity_log_actions_1.ACTIVITY_LOG_ACTIONS.ASSIGNED_SELECTORS_FAILED, `Failed to assign selectors to applications: ${JSON.stringify(vacancyData.selector_assignments)}`);
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E23, "Failed to assign selectors to applications", true, error_types_1.ErrorTypes.DATA);
            }
            return updatedVacancy;
        });
    }
}
exports.AssignApplicationsToSelectors = AssignApplicationsToSelectors;
