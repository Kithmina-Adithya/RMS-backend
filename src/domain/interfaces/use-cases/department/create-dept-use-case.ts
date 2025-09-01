import { Department, CreateDepartmentRequest } from "../../../models/department";

export interface CreateDepartmentUseCase {
    execute(request: CreateDepartmentRequest): Promise<Department>;
}
