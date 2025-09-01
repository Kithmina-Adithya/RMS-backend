import { Department} from "../../models/department";
import { GetAllDepartmentsUseCase } from "../../interfaces/use-cases/department/get-all-dept-use-case";
import { DepartmentRepository } from "../../interfaces/repositories/department-repository";

export class GetAllDepartments implements GetAllDepartmentsUseCase {
  departmentRepository: DepartmentRepository;

  constructor(departmentRepository: DepartmentRepository) {
    this.departmentRepository = departmentRepository;
  }

  async execute(): Promise<Department[]> {
    return this.departmentRepository.findAll();
  }

  async executeById(department_id: number): Promise<Department | null> {
    return this.departmentRepository.findById(department_id);
  }
}
