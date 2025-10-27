import { DepartmentUserUseCase } from "../../interfaces/use-cases/candidate/department-user-use-case";
import { DepartmentUserDashboardData } from "../../models/department-user-dashboard";
import { DepartmentUserDashboardDataSource } from "../../../data/interfaces/department-user-datasource";

export class GetDepartmentUserDashboard implements DepartmentUserUseCase {
    private departmentUserDataSource: DepartmentUserDashboardDataSource;

    constructor(departmentUserDataSource: DepartmentUserDashboardDataSource) {
        this.departmentUserDataSource = departmentUserDataSource;
    }

    async execute(userId: number): Promise<DepartmentUserDashboardData> {
        if (!userId) {
            throw new Error("User ID is required to fetch department user dashboard data");
        }
        return await this.departmentUserDataSource.getDashboardData(userId);
    }
}