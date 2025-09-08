import { Repository } from "typeorm";
import { DepartmentEntity } from "../../../infrastructure/entities/department-entity";
import { DepartmentDataSource } from "../../interfaces/department-datasource";
import { Department, CreateDepartmentRequest, DepartmentResponse, DepartmentListResponse } from "../../../domain/models/department";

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

    async findAllWithCounts(): Promise<DepartmentListResponse[]> {
        // Get all departments with department heads
        const departments = await this.departmentRepository.find({
            relations: ['departmentHead'],
            order: { created_at: 'DESC' }
        });

        // Get counts for each department using Promise.all for efficiency
        const departmentsWithCounts = await Promise.all(
            departments.map(async (dept) => {
                // Count job profiles in this department
                const jobProfilesCount = await this.departmentRepository.manager
                    .getRepository('JobProfileEntity')
                    .count({ where: { department_id: dept.department_id } });

                // Count users assigned to job profiles in this department
                const usersCount = await this.departmentRepository.manager
                    .createQueryBuilder()
                    .select('COUNT(DISTINCT u.id)', 'count')
                    .from('UserEntity', 'u')
                    .innerJoin('JobProfileEntity', 'jp', 'u.job_profile_id = jp.job_profile_id')
                    .where('jp.department_id = :deptId', { deptId: dept.department_id })
                    .getRawOne();

                return this.mapToListResponse(dept, jobProfilesCount, parseInt(usersCount.count) || 0);
            })
        );

        return departmentsWithCounts;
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
        // Prepare the update data
        const updateData: Partial<DepartmentEntity> = {};

        // Handle department_head_id updates (including removal)
        if ('department_head_id' in department) {
            if (department.department_head_id === null || department.department_head_id === undefined) {
                // Explicitly removing department head - set to null
                updateData.department_head_id = null;
            } else {
                // Setting a new department head - validate the user exists
                const userExists = await this.departmentRepository.manager
                    .getRepository('UserEntity')
                    .findOne({ where: { id: department.department_head_id } });
                
                if (!userExists) {
                    throw new Error("Invalid department head user ID");
                }
                updateData.department_head_id = department.department_head_id;
            }
        }

        // Handle other fields
        if ('department_name' in department) {
            updateData.department_name = department.department_name;
        }
        if ('is_active' in department) {
            updateData.is_active = department.is_active;
        }

        // Perform the update with explicit data
        await this.departmentRepository.update(department_id, updateData);
        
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

    private mapToListResponse(entity: DepartmentEntity, jobProfilesCount: number, usersCount: number): DepartmentListResponse {
        return {
            department_id: entity.department_id,
            department_name: entity.department_name,
            department_head_name: entity.departmentHead?.name || 'Not Assigned',
            job_profiles_count: jobProfilesCount || 0,
            users_count: usersCount || 0,
            is_active: entity.is_active
        };
    }

    async findByDepartmentHeadId(department_head_id: number): Promise<DepartmentResponse | null> {
        const department = await this.departmentRepository.findOne({
            where: { department_head_id: department_head_id },
            relations: ['departmentHead']
        });
        return department ? this.mapToResponse(department) : null;
    }

    async findByName(department_name: string): Promise<DepartmentResponse | null> {
        const department = await this.departmentRepository.findOne({
            where: { department_name: department_name },
            relations: ['departmentHead']
        });
        return department ? this.mapToResponse(department) : null;
    }
}