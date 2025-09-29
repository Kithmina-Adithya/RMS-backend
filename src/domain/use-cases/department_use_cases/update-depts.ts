import { Department, UpdateDepartmentRequest } from "../../models/department";
import { UpdateDepartmentUseCase } from "../../interfaces/use-cases/department/update-dept-use-case";
import { DepartmentRepository } from "../../interfaces/repositories/department-repository";
import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";
import { ActivityLogService } from "../../services/Activity_Logs/activity-log-service";
import { DepartmentEmailService } from "../../services/Email/department-email-service";
import { UserRepository } from "../../interfaces/repositories/user-repository";
import { UpdateUserRequest } from "../../models/user";
import { UpdateJobProfileRequest } from "../../models/job-profile";
import successCodes from "../../../config/success.codes";
import { JobProfileDataSource } from "../../interfaces/repositories/job-profile-repository";
import { UserEmailService } from "../../services/Email/email-service";

export class UpdateDepartment implements UpdateDepartmentUseCase {
    departmentRepository: DepartmentRepository;
    activityLogService: ActivityLogService;
    departmentEmailService: DepartmentEmailService;
    userEmailService: UserEmailService;
    userRepository: UserRepository;
    jobProfileRepository: JobProfileDataSource;

    // Role Constants
    private readonly DEPARTMENT_HEAD_ROLE_ID = 3;
    private readonly DEPARTMENT_USER_ROLE_ID = 4;

    constructor(
        departmentRepository: DepartmentRepository, 
        activityLogService: ActivityLogService, 
        departmentEmailService: DepartmentEmailService, 
        userEmailService: UserEmailService,
        userRepository: UserRepository,
        jobProfileRepository: JobProfileDataSource
    ) {
        this.departmentRepository = departmentRepository;
        this.activityLogService = activityLogService;
        this.departmentEmailService = departmentEmailService;
        this.userEmailService = userEmailService;
        this.userRepository = userRepository;
        this.jobProfileRepository = jobProfileRepository;
    }

    async execute(deptData: UpdateDepartmentRequest): Promise<Department | null> {
        // Basic validations
        if (!deptData.department_id) {
            throw new Error(successCodes.MISSING_FIELDS);
        }

        // Fetch the existing department
        const existingDepartment = await this.departmentRepository.findById(deptData.department_id);
        if (!existingDepartment) {
            throw new Error("Department not found");
        }

        // Needed to check the duplicate department name
        if (deptData.department_name && deptData.department_name !== existingDepartment.department_name) {
            const duplicateDept = await this.departmentRepository.findByName(deptData.department_name);
            if (duplicateDept) {
                throw new Error(successCodes.DUPLICATE_ENTRY);
            }
        }

        // Track changes for logging
        const changes: string[] = [];
        
        // Validate department head change
        await this.validateDepartmentHeadChange(deptData);

        // Handle department status changes
        const processedData = await this.handleStatusChanges(deptData, existingDepartment, changes);

        // Handle department head changes
        await this.handleDepartmentHeadChanges(processedData, existingDepartment, changes);

        // Log the activity with all changes
        await this.logDepartmentUpdate(processedData, changes);

        return await this.departmentRepository.update(processedData.department_id, processedData);
    }

    private async validateDepartmentHeadChange(
        deptData: UpdateDepartmentRequest
    ): Promise<void> {
        // Only validate if we're setting a new department head (not removing)
        if (deptData.department_head_id) {
            const existingDeptWithNewHead = await this.departmentRepository.findByDepartmentHeadId(deptData.department_head_id);
            
            // Check if the new head is already heading another department
            if (existingDeptWithNewHead && existingDeptWithNewHead.department_id !== deptData.department_id) {
                throw new Error("Department head is already heading another department");
            }

            // Verify the new head user exists
            const newHeadUser = await this.userRepository.findById(deptData.department_head_id);
            if (!newHeadUser) {
                throw new Error("New department head user not found");
            }
        }
    }

    private async handleStatusChanges(
        deptData: UpdateDepartmentRequest, 
        existingDepartment: Department,
        changes: string[]
    ): Promise<UpdateDepartmentRequest> {
        const processedData = { ...deptData };

        // Handle department deactivation
        if (deptData.is_active === false && existingDepartment.is_active === true) {
            changes.push(`is_active: ${existingDepartment.is_active} → ${deptData.is_active}`);

            // Deactivate all job profiles belonging to this department
            await this.deactivateDepartmentJobProfiles(existingDepartment.department_id, deptData.performedByUserId, changes);
            
            // Remove department head when deactivating
            if (existingDepartment.department_head_id) {
                // Change old head role to department user
                await this.updateUserRole(existingDepartment.department_head_id, this.DEPARTMENT_USER_ROLE_ID, deptData.performedByUserId);

                await this.sendEmailSafely(
                    existingDepartment.department_head_id,
                    'deactivation',
                    existingDepartment.department_name
                );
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
    }

    private async deactivateDepartmentJobProfiles(
        departmentId: number, 
        performedByUserId: number, 
        changes: string[]
    ): Promise<void> {
        try {
            // Get all active job profiles for this department
            const jobProfiles = await this.jobProfileRepository.findByDepartmentId(departmentId);
            const activeJobProfiles = jobProfiles.filter(jp => jp.status === "active");

            for (const jobProfile of activeJobProfiles) {
                // Deactivate the job profile
                const updateJobProfileRequest: UpdateJobProfileRequest = {
                    job_profile_id: jobProfile.job_profile_id,
                    status: "inactive",
                    performedByUserId: performedByUserId
                };

                await this.jobProfileRepository.update(jobProfile.job_profile_id, updateJobProfileRequest);
                changes.push(`Job Profile '${jobProfile.job_profile_title}' (ID: ${jobProfile.job_profile_id}) deactivated`);

                // Get all active users with this job profile
                const usersWithJobProfile = await this.userRepository.findByJobProfileId(jobProfile.job_profile_id);
                const activeUsersWithJobProfile = usersWithJobProfile.filter(user => user.is_active);

                // Deactivate all users with this job profile
                for (const user of activeUsersWithJobProfile) {
                    const updateUserRequest: UpdateUserRequest = {
                        id: user.id,
                        is_active: false,
                        performedByUserId: performedByUserId
                    };

                    await this.userRepository.update(user.id, updateUserRequest);
                    changes.push(`User '${user.name}' (ID: ${user.id}) deactivated due to job profile deactivation`);

                    // Send deactivation email to user
                    await this.sendUserDeactivationEmailSafely(user.id, performedByUserId);
                }

                // Log job profile deactivation
                await this.activityLogService.logActivity(
                    performedByUserId,
                    ACTIVITY_LOG_ACTIONS.JOB_PROFILE_UPDATED,
                    `Job Profile '${jobProfile.job_profile_title}' deactivated due to department deactivation`
                );
            }
        } catch (error) {
            console.error(`Error deactivating job profiles for department ${departmentId}:`, error);
            throw error;
        }
    }

    private async handleDepartmentHeadChanges(
        deptData: UpdateDepartmentRequest, 
        existingDepartment: Department,
        changes: string[]
    ): Promise<void> {
        const oldHeadId = existingDepartment.department_head_id;
        const newHeadId = deptData.department_head_id;

        // Skip if department is being deactivated (already handled)
        if (deptData.is_active === false) {
            return;
        }

        // Case 1: Removing department head (setting to null/undefined)
        if (!newHeadId && oldHeadId) {
            // Change old head role to department user
            await this.updateUserRole(oldHeadId, this.DEPARTMENT_USER_ROLE_ID, deptData.performedByUserId);

            await this.sendEmailSafely(oldHeadId, 'removal', existingDepartment.department_name);
            changes.push(`department_head_id: ${oldHeadId} → null`);
            changes.push(`User ${oldHeadId} role changed from department head to department user`);
        }
        
        // Case 2: Changing department head (different IDs)
        else if (newHeadId && oldHeadId && oldHeadId !== newHeadId) {
            // Change old head role to department user
            await this.updateUserRole(oldHeadId, this.DEPARTMENT_USER_ROLE_ID, deptData.performedByUserId);

            // Change new head role to department head
            await this.updateUserRole(newHeadId, this.DEPARTMENT_HEAD_ROLE_ID, deptData.performedByUserId);

            // Send removal email to old head
            await this.sendEmailSafely(oldHeadId, 'removal', existingDepartment.department_name);
            
            // Send assignment email to new head
            await this.sendEmailSafely(newHeadId, 'assignment', existingDepartment.department_name);
            
            changes.push(`department_head_id: ${oldHeadId} → ${newHeadId}`);
        }
        
        // Case 3: Assigning department head for the first time
        else if (newHeadId && !oldHeadId) {
            // Change new head role to department head
            await this.updateUserRole(newHeadId, this.DEPARTMENT_HEAD_ROLE_ID, deptData.performedByUserId);

            await this.sendEmailSafely(newHeadId, 'assignment', existingDepartment.department_name);
            changes.push(`department_head_id: null → ${newHeadId}`);
        }
    }

    private async sendUserDeactivationEmailSafely(
        userId: number,
        performedByUserId: number
    ): Promise<void> {
        try {
            const user = await this.userRepository.findById(userId);
            if (!user) {
                console.error(`User not found for deactivation email: ${userId}`);
                return;
            }
            
            const updateData: UpdateUserRequest = {
                id: userId,
                is_active: false,
                performedByUserId: performedByUserId
            };

            // use the user update email service to send deactivation email
            await this.userEmailService.sendUserUpdatedEmail(
                user.email,
                user.name,
                updateData
            );
        } catch (emailError) {
            console.error(`Error sending deactivation email to user ${userId}:`, emailError);
        }
    }

    private async sendEmailSafely(
        userId: number, 
        type: 'assignment' | 'removal' | 'deactivation', 
        departmentName: string
    ): Promise<void> {
        try {
            const user = await this.userRepository.findById(userId);
            if (!user) {
                console.error(`User not found for email notification: ${userId}`);
                return;
            }

            switch (type) {
                case 'assignment':
                    await this.departmentEmailService.sendDepartmentHeadAssignmentEmail(
                        user.email, 
                        departmentName
                    );
                    break;
                case 'removal':
                    await this.departmentEmailService.sendDepartmentHeadRemovalEmail(
                        user.email, 
                        departmentName
                    );
                    break;
                case 'deactivation':
                    await this.departmentEmailService.sendDepartmentDeactivationEmail(
                        user.email, 
                        departmentName
                    );
                    break;
            }
        } catch (emailError) {
            console.error(`Error sending ${type} email to user ${userId}:`, emailError);
        }
    }

    private async logDepartmentUpdate(
        deptData: UpdateDepartmentRequest, 
        changes: string[]
    ): Promise<void> {
        if (changes.length === 0) {
            // Log that no changes were made
            await this.activityLogService.logActivity(
                deptData.performedByUserId, 
                ACTIVITY_LOG_ACTIONS.DEPARTMENT_UPDATED, 
                `${deptData.department_name}: No changes made`
            );
        } else {
            // Log all changes
            await this.activityLogService.logActivity(
                deptData.performedByUserId, 
                ACTIVITY_LOG_ACTIONS.DEPARTMENT_UPDATED, 
                `${deptData.department_name}: ${changes.join(', ')}`
            );
        }
    }

    private async updateUserRole(userId: number, roleId: number, performedByUserId: number): Promise<void> {
        try {
            const user = await this.userRepository.findById(userId);
            if (!user) {
                console.error(`User not found for role update: ${userId}`);
                return;
            }

            // Create proper UpdateUserRequest object
            const updateRequest: UpdateUserRequest = {
                id: userId,
                role_id: roleId,
                performedByUserId: performedByUserId
            };

            await this.userRepository.update(userId, updateRequest);
            
            console.log(`Updated user ${userId} role to ${roleId}`);
        } catch (error) {
            console.error(`Error updating user ${userId} role to ${roleId}:`, error);
            throw error; // Re-throw to ensure transaction rollback if needed
        }
    }
}