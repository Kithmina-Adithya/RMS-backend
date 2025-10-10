"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DepartmentDataSourceImpl = void 0;
class DepartmentDataSourceImpl {
    constructor(departmentRepository) {
        this.departmentRepository = departmentRepository;
    }
    findAll() {
        return __awaiter(this, void 0, void 0, function* () {
            const departments = yield this.departmentRepository.find({
                relations: ['departmentHead'],
                order: { created_at: 'DESC' }
            });
            return departments.map(this.mapToResponse);
        });
    }
    findAllWithCounts() {
        return __awaiter(this, void 0, void 0, function* () {
            // Get all departments with department heads
            const departments = yield this.departmentRepository.find({
                relations: ['departmentHead'],
                order: { created_at: 'DESC' }
            });
            // Get counts for each department using Promise.all for efficiency
            const departmentsWithCounts = yield Promise.all(departments.map((dept) => __awaiter(this, void 0, void 0, function* () {
                // Count job profiles in this department
                const jobProfilesCount = yield this.departmentRepository.manager
                    .getRepository('JobProfileEntity')
                    .count({ where: { department_id: dept.department_id } });
                // Count users assigned to job profiles in this department
                const usersCount = yield this.departmentRepository.manager
                    .createQueryBuilder()
                    .select('COUNT(DISTINCT u.id)', 'count')
                    .from('UserEntity', 'u')
                    .innerJoin('JobProfileEntity', 'jp', 'u.job_profile_id = jp.job_profile_id')
                    .where('jp.department_id = :deptId', { deptId: dept.department_id })
                    .getRawOne();
                return this.mapToListResponse(dept, jobProfilesCount, parseInt(usersCount.count) || 0);
            })));
            return departmentsWithCounts;
        });
    }
    findById(department_id) {
        return __awaiter(this, void 0, void 0, function* () {
            const department = yield this.departmentRepository.findOne({
                where: { department_id: department_id },
                relations: ['departmentHead']
            });
            return department ? this.mapToResponse(department) : null;
        });
    }
    findActiveDepartments() {
        return __awaiter(this, void 0, void 0, function* () {
            const departments = yield this.departmentRepository.find({
                where: { is_active: true },
                order: { department_name: 'ASC' },
                relations: ['departmentHead']
            });
            return departments.map(this.mapToResponse);
        });
    }
    create(department) {
        var _a;
        return __awaiter(this, void 0, void 0, function* () {
            // check if the user ID already exists
            const existingDepartment = yield this.departmentRepository.findOne({
                where: { department_name: department.department_name }
            });
            if (existingDepartment) {
                throw new Error("Department already exists");
            }
            // If department_head_id is provided, validate that the user exists
            if (department.department_head_id) {
                const userExists = yield this.departmentRepository.manager
                    .getRepository('UserEntity')
                    .findOne({ where: { id: department.department_head_id } });
                if (!userExists) {
                    throw new Error("Invalid department head user ID");
                }
            }
            const entity = this.departmentRepository.create({
                department_name: department.department_name,
                is_active: (_a = department.is_active) !== null && _a !== void 0 ? _a : true,
                department_head_id: department.department_head_id
            });
            const savedEntity = yield this.departmentRepository.save(entity);
            // Fetch with relations for response
            const departmentWithHead = yield this.departmentRepository.findOne({
                where: { department_id: savedEntity.department_id },
                relations: ['departmentHead']
            });
            if (!departmentWithHead) {
                throw new Error("Failed to retrieve created department");
            }
            return this.mapToResponse(departmentWithHead);
        });
    }
    update(department_id, department) {
        return __awaiter(this, void 0, void 0, function* () {
            // Prepare the update data
            const updateData = {};
            // Handle department_head_id updates (including removal)
            if ('department_head_id' in department) {
                if (department.department_head_id === null || department.department_head_id === undefined) {
                    // Explicitly removing department head - set to null
                    updateData.department_head_id = null;
                }
                else {
                    // Setting a new department head - validate the user exists
                    const userExists = yield this.departmentRepository.manager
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
            yield this.departmentRepository.update(department_id, updateData);
            const updatedEntity = yield this.departmentRepository.findOne({
                where: { department_id: department_id },
                relations: ['departmentHead']
            });
            return updatedEntity ? this.mapToResponse(updatedEntity) : null;
        });
    }
    delete(department_id) {
        return __awaiter(this, void 0, void 0, function* () {
            const result = yield this.departmentRepository.delete(department_id);
            return result.affected !== undefined;
        });
    }
    mapToResponse(entity) {
        var _a;
        return {
            department_id: entity.department_id,
            department_name: entity.department_name,
            is_active: entity.is_active,
            department_head_id: entity.department_head_id,
            department_head_name: (_a = entity.departmentHead) === null || _a === void 0 ? void 0 : _a.name
        };
    }
    mapToListResponse(entity, jobProfilesCount, usersCount) {
        var _a;
        return {
            department_id: entity.department_id,
            department_name: entity.department_name,
            department_head_name: ((_a = entity.departmentHead) === null || _a === void 0 ? void 0 : _a.name) || 'Not Assigned',
            job_profiles_count: jobProfilesCount || 0,
            users_count: usersCount || 0,
            is_active: entity.is_active
        };
    }
    findByDepartmentHeadId(department_head_id) {
        return __awaiter(this, void 0, void 0, function* () {
            const department = yield this.departmentRepository.findOne({
                where: { department_head_id: department_head_id },
                relations: ['departmentHead']
            });
            return department ? this.mapToResponse(department) : null;
        });
    }
    findByName(department_name) {
        return __awaiter(this, void 0, void 0, function* () {
            const department = yield this.departmentRepository.findOne({
                where: { department_name: department_name },
                relations: ['departmentHead']
            });
            return department ? this.mapToResponse(department) : null;
        });
    }
}
exports.DepartmentDataSourceImpl = DepartmentDataSourceImpl;
