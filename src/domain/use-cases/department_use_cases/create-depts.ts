import { Department, CreateDepartmentRequest } from "../../models/department";
import { CreateDepartmentUseCase } from "../../interfaces/use-cases/department/create-dept-use-case";
import { DepartmentRepository } from "../../interfaces/repositories/department-repository";

export class CreateDepartment implements CreateDepartmentUseCase{
    departmentRepository: DepartmentRepository;

    constructor( departmentRepository: DepartmentRepository) {
        this.departmentRepository = departmentRepository;
    }

    async execute(deptData: CreateDepartmentRequest): Promise<Department> {
        // basic validations
        if(!deptData.department_name){
            throw new Error("Department name is required");
        }

        // find any exiting department in the database

        return this.departmentRepository.create(deptData);
    }
}