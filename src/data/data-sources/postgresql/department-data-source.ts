import { Repository } from "typeorm";
import { DepartmentEntity } from "../../../infrastructure/entities/department-entity";
import { DepartmentDataSource } from "../../interfaces/department-datasource";
import { Department, CreateDepartmentRequest, DepartmentResponse } from "../../../domain/models/department";
import { AppDataSource } from "../../../infrastructure/connection/datasource";

export class DepartmentDataSourceImpl implements DepartmentDataSource {
    private departmentRepository: Repository<DepartmentEntity>;

    constructor(departmentRepository: Repository<DepartmentEntity>) {
        this.departmentRepository = departmentRepository;
    }

    async findAll(): Promise<DepartmentResponse[]> {
        const departments = await this.departmentRepository.find({
            order: { created_at: 'DESC' }
        });
        return departments.map(this.mapToResponse);
    }

    async findById(department_id: number): Promise<DepartmentResponse | null> {
        const department = await this.departmentRepository.findOne({
            where: { department_id: department_id }
        });
        return department ? this.mapToResponse(department) : null;
    }

    async findActiveDepartments(): Promise<DepartmentResponse[]> {
        const departments = await this.departmentRepository.find({
            where: { is_active: true },
            order: { department_name: 'ASC' }
        });
        return departments.map(this.mapToResponse);
    }

    async create(department: CreateDepartmentRequest): Promise<DepartmentResponse> {

        // check if the user ID already exists
        const existingDepartment = await this.departmentRepository.findOne({
            where: { department_name: department.department_name }
        });
        if (existingDepartment) {
            throw new Error("Department already exists");
        }

        const entity = this.departmentRepository.create({
            department_name: department.department_name,
            is_active: department.is_active ?? true
        });
        const savedEntity = await this.departmentRepository.save(entity);
        return this.mapToResponse(savedEntity);
    }

    async update(department_id: number, department: Partial<Department>): Promise<DepartmentResponse | null> {
        await this.departmentRepository.update(department_id, department);
        const updatedEntity = await this.departmentRepository.findOne({
            where: { department_id: department_id }
        });
        return updatedEntity ? this.mapToResponse(updatedEntity) : null;
    }

    async delete(department_id: number): Promise<boolean> {
        const result = await this.departmentRepository.delete(department_id);
        return result.affected !== undefined;
    }

    private mapToResponse(entity: DepartmentEntity): DepartmentResponse {
        return {
            department_id: entity.department_id,
            department_name: entity.department_name,
            is_active: entity.is_active,
        };
    }
}