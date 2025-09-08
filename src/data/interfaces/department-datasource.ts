import { Department, CreateDepartmentRequest, DepartmentResponse, DepartmentListResponse } from "../../domain/models/department";

export interface DepartmentDataSource {
  findAll(): Promise<DepartmentResponse[]>;
  findAllWithCounts(): Promise<DepartmentListResponse[]>;
  findById(id: number): Promise<DepartmentResponse | null>;
  findActiveDepartments(): Promise<DepartmentResponse[]>;
  findByDepartmentHeadId(department_head_id: number): Promise<DepartmentResponse | null>;
  findByName(department_name: string): Promise<DepartmentResponse | null>;
  create(data: CreateDepartmentRequest): Promise<DepartmentResponse>;
  update(id: number, data: Partial<Department>): Promise<DepartmentResponse | null>;
  delete(id: number): Promise<boolean>;
}
