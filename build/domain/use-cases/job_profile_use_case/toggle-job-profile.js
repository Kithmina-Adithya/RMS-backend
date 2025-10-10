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
exports.ToggleJobProfile = void 0;
const Errors_1 = require("../../../utils/Errors");
const error_codes_1 = require("../../../config/error.codes");
const error_messages_1 = require("../../../config/error.messages");
const error_types_1 = require("../../../config/error.types");
const activity_log_actions_1 = require("../../constants/activity-log-actions");
class ToggleJobProfile {
    constructor(jobProfileRepository, userRepository, activityLogService, vacancyRepository) {
        this.jobProfileRepository = jobProfileRepository;
        this.userRepository = userRepository;
        this.activityLogService = activityLogService;
        this.vacancyRepository = vacancyRepository;
    }
    // needed to add the vacancy validation for this
    execute(jobProfileData, status) {
        return __awaiter(this, void 0, void 0, function* () {
            // check if there are any active vacancies for this job profile
            // basic validation
            if (!jobProfileData.job_profile_id || !jobProfileData.performedByUserId) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E13, error_messages_1.ErrorMessages.E13, true, error_types_1.ErrorTypes.DATA);
            }
            // Validate ID format
            if (jobProfileData.job_profile_id <= 0 || !Number.isInteger(jobProfileData.job_profile_id)) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E12, error_messages_1.ErrorMessages.E12, true, error_types_1.ErrorTypes.DATA);
            }
            // Check if job profile exists
            const existingJobProfile = yield this.jobProfileRepository.findById(jobProfileData.job_profile_id);
            if (!existingJobProfile) {
                throw new Errors_1.NotFoundError(error_codes_1.ErrorCodes.E11, `Job Profile with ID ${jobProfileData.job_profile_id} not found`, true, error_types_1.ErrorTypes.DATA);
            }
            // check for any active vacancies linked to this job profile before inactivating
            if (status === 'inactivate') {
                const activeVacancies = yield this.vacancyRepository.findActiveVacanciesByJobProfileId(jobProfileData.job_profile_id);
                if (activeVacancies.length > 0) {
                    throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E25, `Cannot inactivate job profile with ID ${jobProfileData.job_profile_id} as there are active vacancies linked to it.`, true, error_types_1.ErrorTypes.DATA);
                }
            }
            // validate performedByUserId exists
            const performingUser = yield this.userRepository.findById(jobProfileData.performedByUserId);
            if (!performingUser) {
                throw new Errors_1.NotFoundError(error_codes_1.ErrorCodes.E11, `User with ID ${jobProfileData.performedByUserId} not found`, true, error_types_1.ErrorTypes.DATA);
            }
            // proceed to toggle the active status
            const toggledJobProfile = yield this.jobProfileRepository.toggleJobProfileStatus(jobProfileData.job_profile_id, status);
            if (!toggledJobProfile) {
                throw new Error('Failed to toggle job profile status');
            }
            yield this.activityLogService.logJobProfileAction(jobProfileData.performedByUserId, jobProfileData.job_profile_id, activity_log_actions_1.ACTIVITY_LOG_ACTIONS.JOB_PROFILE_UPDATED, `Job profile ${existingJobProfile.job_profile_title} ${status === 'activate' ? 'activated' : 'Inactivated'}`);
            return toggledJobProfile;
        });
    }
}
exports.ToggleJobProfile = ToggleJobProfile;
