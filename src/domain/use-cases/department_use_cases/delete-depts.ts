import { DepartmentRepository } from "../../interfaces/repositories/department-repository";
import { DeleteDepartmentUseCase } from "../../interfaces/use-cases/department/delete-dept-use-case";

export class DeleteDepartment implements DeleteDepartmentUseCase{
    departmentRepository: DepartmentRepository;

    constructor(departmentRepository: DepartmentRepository) {
        this.departmentRepository = departmentRepository;
    }

    async execute(department_id: number): Promise<boolean> {
        if (!department_id || department_id <= 0) {
            throw new Error("Invalid department ID");
        }

        const department = await this.departmentRepository.findById(department_id);
        if (!department) {
            throw new Error("Department not found");
        }
        
        const deleted = await this.departmentRepository.delete(department_id);
        return deleted;
    }
}