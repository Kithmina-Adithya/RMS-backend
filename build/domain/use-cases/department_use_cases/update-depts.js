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
exports.UpdateDepartment = void 0;
const activity_log_actions_1 = require("../../constants/activity-log-actions");
const success_codes_1 = __importDefault(require("../../../config/success.codes"));
class UpdateDepartment {
    constructor(departmentRepository, activityLogService, departmentEmailService, userEmailService, userRepository, jobProfileRepository) {
        // Role Constants
        this.DEPARTMENT_HEAD_ROLE_ID = 3;
        this.DEPARTMENT_USER_ROLE_ID = 4;
        this.departmentRepository = departmentRepository;
        this.activityLogService = activityLogService;
        this.departmentEmailService = departmentEmailService;
        this.userEmailService = userEmailService;
        this.userRepository = userRepository;
        this.jobProfileRepository = jobProfileRepository;
    }
    execute(deptData) {
        return __awaiter(this, void 0, void 0, function* () {
            // Basic validations
            if (!deptData.department_id) {
                throw new Error(success_codes_1.default.MISSING_FIELDS);
            }
            // Fetch the existing department
            const existingDepartment = yield this.departmentRepository.findById(deptData.department_id);
            if (!existingDepartment) {
                throw new Error("Department not found");
            }
            // Needed to check the duplicate department name
            if (deptData.department_name && deptData.department_name !== existingDepartment.department_name) {
                const duplicateDept = yield this.departmentRepository.findByName(deptData.department_name);
                if (duplicateDept) {
                    throw new Error(success_codes_1.default.DUPLICATE_ENTRY);
                }
            }
            // Track changes for logging
            const changes = [];
            // Validate department head change
            yield this.validateDepartmentHeadChange(deptData);
            // Handle department status changes
            const processedData = yield this.handleStatusChanges(deptData, existingDepartment, changes);
            // Handle department head changes
            yield this.handleDepartmentHeadChanges(processedData, existingDepartment, changes);
            // Log the activity with all changes
            yield this.logDepartmentUpdate(processedData, changes);
            return yield this.departmentRepository.update(processedData.department_id, processedData);
        });
    }
    validateDepartmentHeadChange(deptData) {
        return __awaiter(this, void 0, void 0, function* () {
            // Only validate if we're setting a new department head (not removing)
            if (deptData.department_head_id) {
                const existingDeptWithNewHead = yield this.departmentRepository.findByDepartmentHeadId(deptData.department_head_id);
                // Check if the new head is already heading another department
                if (existingDeptWithNewHead && existingDeptWithNewHead.department_id !== deptData.department_id) {
                    throw new Error("Department head is already heading another department");
                }
                // Verify the new head user exists
                const newHeadUser = yield this.userRepository.findById(deptData.department_head_id);
                if (!newHeadUser) {
                    throw new Error("New department head user not found");
                }
            }
        });
    }
    handleStatusChanges(deptData, existingDepartment, changes) {
        return __awaiter(this, void 0, void 0, function* () {
            const processedData = Object.assign({}, deptData);
            // Handle department deactivation
            if (deptData.is_active === false && existingDepartment.is_active === true) {
                changes.push(`is_active: ${existingDepartment.is_active} → ${deptData.is_active}`);
                // Deactivate all job profiles belonging to this department
                yield this.deactivateDepartmentJobProfiles(existingDepartment.department_id, deptData.performedByUserId, changes);
                // Remove department head when deactivating
                if (existingDepartment.department_head_id) {
                    // Change old head role to department user
                    yield this.updateUserRole(existingDepartment.department_head_id, this.DEPARTMENT_USER_ROLE_ID, deptData.performedByUserId);
                    yield this.sendEmailSafely(existingDepartment.department_head_id, 'deactivation', existingDepartment.department_name);
                    changes.push(`department_head_id: ${existingDepartment.department_head_id} → null (due to deactivation)`);
                    changes.push(`User ${existingDepartment.department_head_id} role changed from department head to department user`);
                }
                // Force remove department head
                processedData.department_head_id = null;
            }
            // Handle department reactivation
            else if (deptData.is_active === true && existingDepartment.is_active === false) {
                changes.push(`is_active: ${existingDepartment.is_active} → ${deptData.is_active}`);
                // When reactivating, department_head_id can be set via deptData if provided
                // Role change will be handled in handleDepartmentHeadChanges if a new head is assigned
                // Note: Job profiles and users are not automatically reactivated when department is reactivated
                // This should be handled separately if needed
            }
            return processedData;
        });
    }
    deactivateDepartmentJobProfiles(departmentId, performedByUserId, changes) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // Get all active job profiles for this department
                const jobProfiles = yield this.jobProfileRepository.findByDepartmentId(departmentId);
                const activeJobProfiles = jobProfiles.filter(jp => jp.status === "active");
                for (const jobProfile of activeJobProfiles) {
                    // Deactivate the job profile
                    const updateJobProfileRequest = {
                        job_profile_id: jobProfile.job_profile_id,
                        status: "inactive",
                        performedByUserId: performedByUserId
                    };
                    yield this.jobProfileRepository.update(jobProfile.job_profile_id, updateJobProfileRequest);
                    changes.push(`Job Profile '${jobProfile.job_profile_title}' (ID: ${jobProfile.job_profile_id}) deactivated`);
                    // Get all active users with this job profile
                    const usersWithJobProfile = yield this.userRepository.findByJobProfileId(jobProfile.job_profile_id);
                    const activeUsersWithJobProfile = usersWithJobProfile.filter(user => user.is_active);
                    // Deactivate all users with this job profile
                    for (const user of activeUsersWithJobProfile) {
                        const updateUserRequest = {
                            id: user.id,
                            is_active: false,
                            performedByUserId: performedByUserId
                        };
                        yield this.userRepository.update(user.id, updateUserRequest);
                        changes.push(`User '${user.name}' (ID: ${user.id}) deactivated due to job profile deactivation`);
                        // Send deactivation email to user
                        yield this.sendUserDeactivationEmailSafely(user.id, performedByUserId);
                    }
                    // Log job profile deactivation
                    yield this.activityLogService.logActivity(performedByUserId, activity_log_actions_1.ACTIVITY_LOG_ACTIONS.JOB_PROFILE_UPDATED, `Job Profile '${jobProfile.job_profile_title}' deactivated due to department deactivation`);
                }
            }
            catch (error) {
                console.error(`Error deactivating job profiles for department ${departmentId}:`, error);
                throw error;
            }
        });
    }
    handleDepartmentHeadChanges(deptData, existingDepartment, changes) {
        return __awaiter(this, void 0, void 0, function* () {
            const oldHeadId = existingDepartment.department_head_id;
            const newHeadId = deptData.department_head_id;
            // Skip if department is being deactivated (already handled)
            if (deptData.is_active === false) {
                return;
            }
            // Case 1: Removing department head (setting to null/undefined)
            if (!newHeadId && oldHeadId) {
                // Change old head role to department user
                yield this.updateUserRole(oldHeadId, this.DEPARTMENT_USER_ROLE_ID, deptData.performedByUserId);
                yield this.sendEmailSafely(oldHeadId, 'removal', existingDepartment.department_name);
                changes.push(`department_head_id: ${oldHeadId} → null`);
                changes.push(`User ${oldHeadId} role changed from department head to department user`);
            }
            // Case 2: Changing department head (different IDs)
            else if (newHeadId && oldHeadId && oldHeadId !== newHeadId) {
                // Change old head role to department user
                yield this.updateUserRole(oldHeadId, this.DEPARTMENT_USER_ROLE_ID, deptData.performedByUserId);
                // Change new head role to department head
                yield this.updateUserRole(newHeadId, this.DEPARTMENT_HEAD_ROLE_ID, deptData.performedByUserId);
                // Send removal email to old head
                yield this.sendEmailSafely(oldHeadId, 'removal', existingDepartment.department_name);
                // Send assignment email to new head
                yield this.sendEmailSafely(newHeadId, 'assignment', existingDepartment.department_name);
                changes.push(`department_head_id: ${oldHeadId} → ${newHeadId}`);
            }
            // Case 3: Assigning department head for the first time
            else if (newHeadId && !oldHeadId) {
                // Change new head role to department head
                yield this.updateUserRole(newHeadId, this.DEPARTMENT_HEAD_ROLE_ID, deptData.performedByUserId);
                yield this.sendEmailSafely(newHeadId, 'assignment', existingDepartment.department_name);
                changes.push(`department_head_id: null → ${newHeadId}`);
            }
        });
    }
    sendUserDeactivationEmailSafely(userId, performedByUserId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const user = yield this.userRepository.findById(userId);
                if (!user) {
                    console.error(`User not found for deactivation email: ${userId}`);
                    return;
                }
                const updateData = {
                    id: userId,
                    is_active: false,
                    performedByUserId: performedByUserId
                };
                // use the user update email service to send deactivation email
                yield this.userEmailService.sendUserUpdatedEmail(user.email, user.name, updateData);
            }
            catch (emailError) {
                console.error(`Error sending deactivation email to user ${userId}:`, emailError);
            }
        });
    }
    sendEmailSafely(userId, type, departmentName) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const user = yield this.userRepository.findById(userId);
                if (!user) {
                    console.error(`User not found for email notification: ${userId}`);
                    return;
                }
                switch (type) {
                    case 'assignment':
                        yield this.departmentEmailService.sendDepartmentHeadAssignmentEmail(user.email, departmentName);
                        break;
                    case 'removal':
                        yield this.departmentEmailService.sendDepartmentHeadRemovalEmail(user.email, departmentName);
                        break;
                    case 'deactivation':
                        yield this.departmentEmailService.sendDepartmentDeactivationEmail(user.email, departmentName);
                        break;
                }
            }
            catch (emailError) {
                console.error(`Error sending ${type} email to user ${userId}:`, emailError);
            }
        });
    }
    logDepartmentUpdate(deptData, changes) {
        return __awaiter(this, void 0, void 0, function* () {
            if (changes.length === 0) {
                // Log that no changes were made
                yield this.activityLogService.logActivity(deptData.performedByUserId, activity_log_actions_1.ACTIVITY_LOG_ACTIONS.DEPARTMENT_UPDATED, `${deptData.department_name}: No changes made`);
            }
            else {
                // Log all changes
                yield this.activityLogService.logActivity(deptData.performedByUserId, activity_log_actions_1.ACTIVITY_LOG_ACTIONS.DEPARTMENT_UPDATED, `${deptData.department_name}: ${changes.join(', ')}`);
            }
        });
    }
    updateUserRole(userId, roleId, performedByUserId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const user = yield this.userRepository.findById(userId);
                if (!user) {
                    console.error(`User not found for role update: ${userId}`);
                    return;
                }
                // Create proper UpdateUserRequest object
                const updateRequest = {
                    id: userId,
                    role_id: roleId,
                    performedByUserId: performedByUserId
                };
                yield this.userRepository.update(userId, updateRequest);
                console.log(`Updated user ${userId} role to ${roleId}`);
            }
            catch (error) {
                console.error(`Error updating user ${userId} role to ${roleId}:`, error);
                throw error; // Re-throw to ensure transaction rollback if needed
            }
        });
    }
}
exports.UpdateDepartment = UpdateDepartment;
