import { AdminDashboardDataSource } from "../../../data/interfaces/admin-dashboard-datasource";
import { AdminDashboardData } from "../../models/admin-dashboard";
import { GetDashboardDataUseCase } from "../../interfaces/use-cases/candidate/dashboard-use-case";

export class GetAdminDashboardData implements GetDashboardDataUseCase {
    private adminDashboardDataSource: AdminDashboardDataSource;

    constructor(adminDashboardDataSource: AdminDashboardDataSource) {
        this.adminDashboardDataSource = adminDashboardDataSource;
    }

    async execute(): Promise<AdminDashboardData> {
        try {
            return await this.adminDashboardDataSource.getDashboardData();
        } catch (error) {
        throw new Error(`Failed to fetch dashboard data: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
}