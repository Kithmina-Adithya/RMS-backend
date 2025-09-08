import { Department, UpdateDepartmentRequest } from "../../models/department";
import { UpdateDepartmentUseCase } from "../../interfaces/use-cases/department/update-dept-use-case";
import { DepartmentRepository } from "../../interfaces/repositories/department-repository";
import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";
import { ActivityLogService } from "../../services/activity-log-service";
import { DepartmentEmailService } from "../../services/department-email-service";
import { UserRepository } from "../../interfaces/repositories/user-repository";

export class UpdateDepartment implements UpdateDepartmentUseCase {
    departmentRepository: DepartmentRepository;
    activityLogService: ActivityLogService;
    departmentEmailService: DepartmentEmailService;
    userRepository: UserRepository;

    constructor(
        departmentRepository: DepartmentRepository, 
        activityLogService: ActivityLogService, 
        departmentEmailService: DepartmentEmailService, 
        userRepository: UserRepository
    ) {
        this.departmentRepository = departmentRepository;
        this.activityLogService = activityLogService;
        this.departmentEmailService = departmentEmailService;
        this.userRepository = userRepository;
    }

    async execute(deptData: UpdateDepartmentRequest): Promise<Department | null> {
        // Basic validations
        if (!deptData.department_id) {
            throw new Error("Department ID is required");
        }

        // Fetch the existing department
        const existingDepartment = await this.departmentRepository.findById(deptData.department_id);
        if (!existingDepartment) {
            throw new Error("Department not found");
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
            
            // Remove department head when deactivating
            if (existingDepartment.department_head_id) {
                await this.sendEmailSafely(
                    existingDepartment.department_head_id,
                    'deactivation',
                    existingDepartment.department_name
                );
                changes.push(`department_head_id: ${existingDepartment.department_head_id} → null (due to deactivation)`);
            }
            
            // Force remove department head
            processedData.department_head_id = null;
        }
        
        // Handle department reactivation
        else if (deptData.is_active === true && existingDepartment.is_active === false) {
            changes.push(`is_active: ${existingDepartment.is_active} → ${deptData.is_active}`);
            // When reactivating, department_head_id can be set via deptData if provided
        }

        return processedData;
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
            await this.sendEmailSafely(oldHeadId, 'removal', existingDepartment.department_name);
            changes.push(`department_head_id: ${oldHeadId} → null`);
        }
        
        // Case 2: Changing department head (different IDs)
        else if (newHeadId && oldHeadId && oldHeadId !== newHeadId) {
            // Send removal email to old head
            await this.sendEmailSafely(oldHeadId, 'removal', existingDepartment.department_name);
            
            // Send assignment email to new head
            await this.sendEmailSafely(newHeadId, 'assignment', existingDepartment.department_name);
            
            changes.push(`department_head_id: ${oldHeadId} → ${newHeadId}`);
        }
        
        // Case 3: Assigning department head for the first time
        else if (newHeadId && !oldHeadId) {
            await this.sendEmailSafely(newHeadId, 'assignment', existingDepartment.department_name);
            changes.push(`department_head_id: null → ${newHeadId}`);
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
}