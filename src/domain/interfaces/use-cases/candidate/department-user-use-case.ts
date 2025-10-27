import { DepartmentUserDashboardData } from "../../../models/department-user-dashboard";

export interface DepartmentUserUseCase {
    execute(userId: number): Promise<DepartmentUserDashboardData>;
}