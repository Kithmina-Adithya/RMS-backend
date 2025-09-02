import { DepartmentListResponse } from "../../models/department";
import { DepartmentRepository } from "../../interfaces/repositories/department-repository";

export interface GetAllDepartmentsWithCountsUseCase {
    execute(): Promise<DepartmentListResponse[]>;
}

export class GetAllDepartmentsWithCounts implements GetAllDepartmentsWithCountsUseCase {
    constructor(private departmentRepository: DepartmentRepository) {}

    async execute(): Promise<DepartmentListResponse[]> {
        try {
            return await this.departmentRepository.findAllWithCounts();
        } catch (error) {
            throw new Error(`Failed to retrieve departments: ${error}`);
        }
    }
}