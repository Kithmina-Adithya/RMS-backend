import { Department, CreateDepartmentRequest } from "../../models/department";
import { CreateDepartmentUseCase } from "../../interfaces/use-cases/department/create-dept-use-case";
import { DepartmentRepository } from "../../interfaces/repositories/department-repository";
import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";
import { ActivityLogService } from "../../services/Activity_Logs/activity-log-service";
import { UserRepository } from "../../interfaces/repositories/user-repository";
import { DepartmentEmailService } from "../../services/Email/department-email-service";
import { BadRequestError } from "../../../utils/Errors";

export class CreateDepartment implements CreateDepartmentUseCase{
    departmentRepository: DepartmentRepository;
    activityLogService: ActivityLogService;
    userRepository: UserRepository;
    departmentEmailService: DepartmentEmailService;    

    constructor(departmentRepository: DepartmentRepository, activityLogService: ActivityLogService, userRepository: UserRepository, departmentEmailService: DepartmentEmailService) {
        this.departmentRepository = departmentRepository;
        this.activityLogService = activityLogService;
        this.userRepository = userRepository;
        this.departmentEmailService = departmentEmailService;
    }

    async execute(deptData: CreateDepartmentRequest): Promise<Department> {
        // basic validations
        if(!deptData.department_name){
            throw new Error("Department name is required");
        }

        // find any exiting department in the database
        const existingDept = await this.departmentRepository.findByName(deptData.department_name);
        if(existingDept){
            throw new Error("Department with this name already exists");
        }

        // if the department head is being assigned, ensure the head is not already heading another department
        if(deptData.department_head_id){
            const existingDeptWithHead = await this.departmentRepository.findByDepartmentHeadId(deptData.department_head_id);
            if(existingDeptWithHead){
                throw new Error("Department head is already heading another department");
            }   
        }

        // Send the email for the user assigned as the department head
        if (deptData.department_head_id) {
            try {
                const headUser = await this.userRepository.findById(deptData.department_head_id);
                if (headUser) {
                    await this.departmentEmailService.sendDepartmentHeadAssignmentEmail(headUser.email, deptData.department_name);
                }
            } catch (emailError) {
                console.error('Error sending assignment email:', emailError);
            }
        }

        // activity logs
        // add the details with the department name for the details argument
        await this.activityLogService.logActivity(deptData.performedByUserId, ACTIVITY_LOG_ACTIONS.DEPARTMENT_CREATED, `Created this department: ${deptData.department_name}`);

        return this.departmentRepository.create(deptData);
    }
}