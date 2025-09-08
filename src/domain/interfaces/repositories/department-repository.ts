import { Department, CreateDepartmentRequest, UpdateDepartmentRequest, DepartmentListResponse } from "../../models/department";

export interface DepartmentRepository {
  findAll(): Promise<Department[]>;
  findAllWithCounts(): Promise<DepartmentListResponse[]>;
  findById(department_id: number): Promise<Department | null>;
  findByDepartmentHeadId(department_head_id: number): Promise<Department | null>;
  findByName(department_name: string): Promise<Department | null>;
  update(department_id: number, data: UpdateDepartmentRequest): Promise<Department | null>;
  delete(department_id: number): Promise<boolean>;
  create(data: CreateDepartmentRequest): Promise<Department>;
}