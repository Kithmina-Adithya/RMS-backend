import { AdminDashboardData } from "../../../models/admin-dashboard";

export interface GetDashboardDataUseCase {
  execute(): Promise<AdminDashboardData>;
}