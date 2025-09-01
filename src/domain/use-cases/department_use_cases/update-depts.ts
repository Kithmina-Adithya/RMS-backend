import { Department, UpdateDepartmentRequest } from "../../models/department";
import { UpdateDepartmentUseCase } from "../../interfaces/use-cases/department/update-dept-use-case";
import { DepartmentRepository } from "../../interfaces/repositories/department-repository";

export class UpdateDepartment implements UpdateDepartmentUseCase {
    departmentRepository: DepartmentRepository;

    constructor(departmentRepository: DepartmentRepository) {
        this.departmentRepository = departmentRepository;
    }

    async execute(deptData: UpdateDepartmentRequest): Promise<Department | null> {
        // basic validations
        if(!deptData.department_id) {
            throw new Error("Department ID is required");
        }
        
        return await this.departmentRepository.update(deptData.department_id, deptData);
    }
}