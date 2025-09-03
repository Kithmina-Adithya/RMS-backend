import { Department, CreateDepartmentRequest } from "../../models/department";
import { CreateDepartmentUseCase } from "../../interfaces/use-cases/department/create-dept-use-case";
import { DepartmentRepository } from "../../interfaces/repositories/department-repository";
import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";
import { ActivityLogService } from "../../services/activity-log-service";

export class CreateDepartment implements CreateDepartmentUseCase{
    departmentRepository: DepartmentRepository;
    activityLogService: ActivityLogService;

    constructor( departmentRepository: DepartmentRepository, activityLogService: ActivityLogService) {
        this.departmentRepository = departmentRepository;
        this.activityLogService = activityLogService;
    }

    async execute(deptData: CreateDepartmentRequest): Promise<Department> {
        // basic validations
        if(!deptData.department_name){
            throw new Error("Department name is required");
        }

        // find any exiting department in the database

        // activity logs
        // add the details with the department name for the details argument
        await this.activityLogService.logActivity(deptData.performedByUserId, ACTIVITY_LOG_ACTIONS.DEPARTMENT_CREATED, `Created this department: ${deptData.department_name}`);

        return this.departmentRepository.create(deptData);
    }
}