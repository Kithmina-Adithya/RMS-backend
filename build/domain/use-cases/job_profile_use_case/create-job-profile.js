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
exports.CreateJobProfile = void 0;
const error_codes_1 = require("../../../config/error.codes");
const error_messages_1 = require("../../../config/error.messages");
const error_types_1 = require("../../../config/error.types");
const Errors_1 = require("../../../utils/Errors");
const activity_log_actions_1 = require("../../constants/activity-log-actions");
class CreateJobProfile {
    constructor(jobProfileRepository, departmentRepository, userRepository, featureRepository, activityLogService) {
        this.jobProfileRepository = jobProfileRepository;
        this.departmentRepository = departmentRepository;
        this.userRepository = userRepository;
        this.featureRepository = featureRepository;
        this.activityLogService = activityLogService;
    }
    execute(jobProfileData) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!jobProfileData.job_profile_title || !jobProfileData.department_id) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E13, error_messages_1.ErrorMessages.E13, true, error_types_1.ErrorTypes.DATA);
            }
            // Validate performedByUserId is provided
            if (!jobProfileData.performedByUserId) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E9, error_messages_1.ErrorMessages.E9, true, error_types_1.ErrorTypes.DATA);
            }
            // check if there are department head in that department
            const department = yield this.departmentRepository.findById(jobProfileData.department_id);
            // if there is no department head, "Please assign a department head to get the approval for this Job Profile"
            if (!department) {
                throw new Errors_1.NotFoundError(error_codes_1.ErrorCodes.E8, error_messages_1.ErrorMessages.E8, true, error_types_1.ErrorTypes.DATA);
            }
            else if (!department.department_head_id) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E19, error_messages_1.ErrorMessages.E19, true, error_types_1.ErrorTypes.DATA);
            }
            //  Check if the reporting job profile exists, if provided
            if (jobProfileData.reporting_job_id) {
                const reportingJobProfile = yield this.jobProfileRepository.findActiveJobProfiles(jobProfileData.reporting_job_id);
                if (!reportingJobProfile) {
                    throw new Errors_1.NotFoundError(error_codes_1.ErrorCodes.E8, "Reporting job profile not found or not active", true, error_types_1.ErrorTypes.DATA);
                }
            }
            // Check for duplicate job titles within the same department
            const existingJobProfiles = yield this.jobProfileRepository.findByDepartmentId(jobProfileData.department_id);
            const duplicateJobProfile = existingJobProfiles.find(jp => jp.job_profile_title.toLowerCase() === jobProfileData.job_profile_title.toLowerCase());
            if (duplicateJobProfile) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E14, error_messages_1.ErrorMessages.E14, true, error_types_1.ErrorTypes.DATA);
            }
            // Needed to check if the performedByUserId is in the users table
            const performingUser = yield this.userRepository.findById(jobProfileData.performedByUserId);
            if (!performingUser) {
                throw new Errors_1.NotFoundError(error_codes_1.ErrorCodes.E11, error_messages_1.ErrorMessages.E11, true, error_types_1.ErrorTypes.DATA);
            }
            // check performing user has create job profile feature
            const userFeatures = yield this.featureRepository.getFeaturesByUserId(performingUser.id);
            // Check the role id of the performing user, if department head, set the is_approved to true, if not, false
            // call the department head id from the environment variables
            if (performingUser.role_id === parseInt(process.env.DEPARTMENT_HEAD_ID || "3")) { // 3 is the role_id for department head
                jobProfileData.status = "Active";
            }
            else if (userFeatures.find(feature => feature.feature_name === "JP001")) { // add correct feature id here
                jobProfileData.status = "Active";
            }
            else {
                jobProfileData.status = "Pending";
            }
            try {
                // Create the job profile
                const createdJobProfile = yield this.jobProfileRepository.create(jobProfileData);
                // Log the activity after successful creation
                yield this.activityLogService.logActivity(jobProfileData.performedByUserId, activity_log_actions_1.ACTIVITY_LOG_ACTIONS.JOB_PROFILE_CREATED, `Created job profile: ${jobProfileData.job_profile_title}`);
                return createdJobProfile;
            }
            catch (error) {
                // Log error if job profile creation fails
                yield this.activityLogService.logActivity(jobProfileData.performedByUserId, activity_log_actions_1.ACTIVITY_LOG_ACTIONS.JOB_PROFILE_CREATION_FAILED, `Failed to create job profile: ${jobProfileData.job_profile_title}. Error: ${error.message}`);
                throw error;
            }
        });
    }
}
exports.CreateJobProfile = CreateJobProfile;
