import { Department, UpdateDepartmentRequest } from "../../../models/department";

export interface UpdateDepartmentUseCase {
  execute(request: UpdateDepartmentRequest): Promise<Department | null>;
}
