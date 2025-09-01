import { Department, CreateDepartmentRequest, UpdateDepartmentRequest } from "../../models/department";

export interface DepartmentRepository {
  findAll(): Promise<Department[]>;
  findById(department_id: number): Promise<Department | null>;
  update(department_id: number, data: UpdateDepartmentRequest): Promise<Department | null>;
  delete(department_id: number): Promise<boolean>;
  create(data: CreateDepartmentRequest): Promise<Department>;
}