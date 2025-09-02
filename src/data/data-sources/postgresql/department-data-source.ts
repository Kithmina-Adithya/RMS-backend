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
            relations: ['departmentHead'],
            order: { created_at: 'DESC' }
        });
        return departments.map(this.mapToResponse);
    }

    async findById(department_id: number): Promise<DepartmentResponse | null> {
        const department = await this.departmentRepository.findOne({
            where: { department_id: department_id },
            relations: ['departmentHead']
        });
        return department ? this.mapToResponse(department) : null;
    }

    async findActiveDepartments(): Promise<DepartmentResponse[]> {
        const departments = await this.departmentRepository.find({
            where: { is_active: true },
            order: { department_name: 'ASC' },
            relations: ['departmentHead']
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

        // If department_head_id is provided, validate that the user exists
        if (department.department_head_id) {
            const userExists = await this.departmentRepository.manager
                .getRepository('UserEntity')
                .findOne({ where: { id: department.department_head_id } });
            
            if (!userExists) {
                throw new Error("Invalid department head user ID");
            }
        }

        const entity = this.departmentRepository.create({
            department_name: department.department_name,
            is_active: department.is_active ?? true,
            department_head_id: department.department_head_id
        });
        const savedEntity = await this.departmentRepository.save(entity);

        // Fetch with relations for response
        const departmentWithHead = await this.departmentRepository.findOne({
            where: { department_id: savedEntity.department_id },
            relations: ['departmentHead']
        });

        if (!departmentWithHead) {
            throw new Error("Failed to retrieve created department");
        }

        return this.mapToResponse(departmentWithHead);
    }

    async update(department_id: number, department: Partial<Department>): Promise<DepartmentResponse | null> {
        // If department_head_id is being updated, validate that the user exists
        if (department.department_head_id !== undefined) {
            if (department.department_head_id !== null) {
                const userExists = await this.departmentRepository.manager
                    .getRepository('UserEntity')
                    .findOne({ where: { id: department.department_head_id } });
                
                if (!userExists) {
                    throw new Error("Invalid department head user ID");
                }
            }
        }

        await this.departmentRepository.update(department_id, department);
        const updatedEntity = await this.departmentRepository.findOne({
            where: { department_id: department_id },
            relations: ['departmentHead']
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
            department_head_id: entity.department_head_id,
            department_head_name: entity.departmentHead?.name
        };
    }
}