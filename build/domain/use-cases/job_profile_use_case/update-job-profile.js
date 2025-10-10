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
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateJobProfile = void 0;
const error_messages_1 = require("../../../config/error.messages");
const error_codes_1 = require("../../../config/error.codes");
const error_types_1 = require("../../../config/error.types");
const Errors_1 = require("../../../utils/Errors");
const activity_log_actions_1 = require("../../constants/activity-log-actions");
class UpdateJobProfile {
    constructor(jobProfileRepository, userRepository, activityLogService) {
        this.jobProfileRepository = jobProfileRepository;
        this.userRepository = userRepository;
        this.activityLogService = activityLogService;
    }
    execute(jobProfileData) {
        return __awaiter(this, void 0, void 0, function* () {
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
            // validate performedByUserId exists
            const performingUser = yield this.userRepository.findById(jobProfileData.performedByUserId);
            if (!performingUser) {
                throw new Errors_1.NotFoundError(error_codes_1.ErrorCodes.E11, `User with ID ${jobProfileData.performedByUserId} not found`, true, error_types_1.ErrorTypes.DATA);
            }
            //  Check if the reporting job profile exists, if provided
            if (jobProfileData.reporting_job_id) {
                const reportingJobProfile = yield this.jobProfileRepository.findActiveJobProfiles(jobProfileData.reporting_job_id);
                if (!reportingJobProfile) {
                    throw new Errors_1.NotFoundError(error_codes_1.ErrorCodes.E8, "Reporting job profile not found or not active", true, error_types_1.ErrorTypes.DATA);
                }
            }
            // validate the reporting_job_id exists if provided
            if (jobProfileData.reporting_job_id) {
                const reportingJobProfile = yield this.jobProfileRepository.findById(jobProfileData.reporting_job_id);
                if (!reportingJobProfile) {
                    throw new Errors_1.NotFoundError(error_codes_1.ErrorCodes.E11, `Job Profile with ID ${jobProfileData.reporting_job_id} not found`, true, error_types_1.ErrorTypes.DATA);
                }
                // Prevent setting a job profile to report to itself
                if (jobProfileData.reporting_job_id === jobProfileData.job_profile_id) {
                    throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E13, "A Job Profile cannot report to itself", true, error_types_1.ErrorTypes.DATA);
                }
            }
            // check if carder amount is being updated, if yes, log the activity
            // check if reporting_job_id is being updated, if yes, log the activity
            if (jobProfileData.carder_amount != existingJobProfile.carder_amount || jobProfileData.reporting_job_id != existingJobProfile.reporting_job_id) {
                yield this.activityLogService.logJobProfileAction(jobProfileData.performedByUserId, jobProfileData.job_profile_id, activity_log_actions_1.ACTIVITY_LOG_ACTIONS.JOB_PROFILE_UPDATED, `Updated fields: ${jobProfileData.carder_amount !== undefined ? 'Carder Amount ' : ''}${jobProfileData.reporting_job_id !== undefined ? 'Reporting Job ID' : ''}`);
            }
            // Only allow active job profiles to be updated
            if (existingJobProfile.status !== process.env.ACTIVE_STATUS) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E13, "Only active job profiles can be updated", true, error_types_1.ErrorTypes.DATA);
            }
            // exclude performedByUserId from the update data
            const { performedByUserId, job_profile_id } = jobProfileData, updateData = __rest(jobProfileData, ["performedByUserId", "job_profile_id"]);
            const updatedJobProfile = yield this.jobProfileRepository.update(jobProfileData.job_profile_id, updateData);
            return updatedJobProfile;
        });
    }
}
exports.UpdateJobProfile = UpdateJobProfile;
