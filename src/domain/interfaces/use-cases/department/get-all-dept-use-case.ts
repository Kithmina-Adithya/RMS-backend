import { Department } from "../../../models/department";

export interface GetAllDepartmentsUseCase {
  execute(): Promise<Department[]>;
}