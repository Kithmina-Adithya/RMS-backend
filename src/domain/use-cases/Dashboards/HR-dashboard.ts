import { HRDashboardDataSource } from "../../../data/interfaces/HR-dashboard-datasource";
import { GetHRDashboardDataUseCase } from "../../interfaces/use-cases/candidate/HR-dashboard-use-case";
import { HRDashboardData } from "../../models/HR-dashboard";

export class GetHRDashboard implements GetHRDashboardDataUseCase {
    private hrDashboardDataSource: HRDashboardDataSource;

    constructor(hrDashboardDataSource: HRDashboardDataSource) {
        this.hrDashboardDataSource = hrDashboardDataSource;
    }

    async execute(userId?: number): Promise<HRDashboardData> {
        try {
            return await this.hrDashboardDataSource.getDashboardData(userId);
        } catch (error) {
            console.error("Error in GetHRDashboard use case:", error);
            throw new Error("Failed to fetch HR dashboard data");
        }
    }
}