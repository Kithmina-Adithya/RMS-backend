import { DepartmentRepository } from "../interfaces/repositories/department-repository";
import { DepartmentDataSource } from "../../data/interfaces/department-datasource";
import { Department, CreateDepartmentRequest, UpdateDepartmentRequest, DepartmentListResponse } from "../models/department";

export class DepartmentRepositoryImpl implements DepartmentRepository {
  constructor(private dataSource: DepartmentDataSource) {}

  async findAll(): Promise<Department[]> {
    return this.dataSource.findAll();
  }

  async findById(department_id: number): Promise<Department | null> {
    return this.dataSource.findById(department_id);
  }

  async update(department_id: number, data: UpdateDepartmentRequest): Promise<Department | null> {
    return this.dataSource.update(department_id, data);
  }

  async delete(department_id: number): Promise<boolean> {
    return this.dataSource.delete(department_id);
  }

  async create(data: CreateDepartmentRequest): Promise<Department> {
    return this.dataSource.create(data);
  }

  async findAllWithCounts(): Promise<DepartmentListResponse[]> {
    return this.dataSource.findAllWithCounts();
  }

  async findByDepartmentHeadId(department_head_id: number): Promise<Department | null> {
    return this.dataSource.findByDepartmentHeadId(department_head_id);
  }

  async findByName(department_name: string): Promise<Department | null> {
    return this.dataSource.findByName(department_name);
  }

  async findActiveDepartments(): Promise<Department[]> {
    return this.dataSource.findActiveDepartments();
  }
}
