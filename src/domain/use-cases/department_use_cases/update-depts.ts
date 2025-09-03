import { Department, UpdateDepartmentRequest } from "../../models/department";
import { UpdateDepartmentUseCase } from "../../interfaces/use-cases/department/update-dept-use-case";
import { DepartmentRepository } from "../../interfaces/repositories/department-repository";
import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";
import { ActivityLogService } from "../../services/activity-log-service";

export class UpdateDepartment implements UpdateDepartmentUseCase {
    departmentRepository: DepartmentRepository;
    activityLogService: ActivityLogService;

    constructor(departmentRepository: DepartmentRepository, activityLogService: ActivityLogService) {
        this.departmentRepository = departmentRepository;
        this.activityLogService = activityLogService;
    }

    async execute(deptData: UpdateDepartmentRequest): Promise<Department | null> {
        // basic validations
        if(!deptData.department_id) {
            throw new Error("Department ID is required");
        }

        // Log the activity
        // if the department head edited - log the activity
        if (deptData.department_head_id) {
            await this.activityLogService.logActivity(deptData.performedByUserId, ACTIVITY_LOG_ACTIONS.DEPARTMENT_UPDATED, ` ${deptData.department_name}: edited these attributes - department_head_id: ${deptData.department_head_id}`);
        } else {
            await this.activityLogService.logActivity(deptData.performedByUserId, ACTIVITY_LOG_ACTIONS.DEPARTMENT_UPDATED, ` ${deptData.department_name}: edited these attributes - is_active: ${deptData.is_active}`);
        }

        return await this.departmentRepository.update(deptData.department_id, deptData);
    }
}