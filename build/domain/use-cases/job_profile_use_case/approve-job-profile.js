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
exports.ApproveJobProfile = void 0;
const error_codes_1 = require("../../../config/error.codes");
const error_messages_1 = require("../../../config/error.messages");
const error_types_1 = require("../../../config/error.types");
const Errors_1 = require("../../../utils/Errors");
const activity_log_actions_1 = require("../../constants/activity-log-actions");
class ApproveJobProfile {
    constructor(jobProfileRepository, userRepository, featureRepository, activityLogService) {
        this.jobProfileRepository = jobProfileRepository;
        this.userRepository = userRepository;
        this.featureRepository = featureRepository;
        this.activityLogService = activityLogService;
    }
    execute(jobProfileData) {
        return __awaiter(this, void 0, void 0, function* () {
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
            else if (existingJobProfile.status !== 'Pending') {
                // throw a error if the job profile is not in pending status
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E14, "Only job profiles with 'Pending' status can be approved", true, error_types_1.ErrorTypes.DATA);
            }
            // validate performedByUserId exists
            const performingUser = yield this.userRepository.findById(jobProfileData.performedByUserId);
            if (!performingUser) {
                throw new Errors_1.NotFoundError(error_codes_1.ErrorCodes.E11, `User with ID ${jobProfileData.performedByUserId} not found`, true, error_types_1.ErrorTypes.DATA);
            }
            // check performing user has approve job profile feature
            const userFeatures = yield this.featureRepository.getFeaturesByUserId(performingUser.id);
            if (userFeatures.length === 0 || !userFeatures.find(feature => feature.feature_id === "JP008")) { // check if the user has the access to approve job profiles
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E7, error_messages_1.ErrorMessages.E7, true, error_types_1.ErrorTypes.DATA);
            }
            // Log the approval action
            yield this.activityLogService.logJobProfileAction(jobProfileData.performedByUserId, jobProfileData.job_profile_id, activity_log_actions_1.ACTIVITY_LOG_ACTIONS.JOB_PROFILE_APPROVED, 'Approved Job Profile');
            const updateData = {
                status: 'Active'
            };
            // Update the job profile
            const updatedJobProfile = yield this.jobProfileRepository.update(jobProfileData.job_profile_id, updateData);
            return updatedJobProfile;
        });
    }
}
exports.ApproveJobProfile = ApproveJobProfile;
