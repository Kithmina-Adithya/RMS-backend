import { AdminDashboardData } from "../../../models/admin-dashboard";
import { HRDashboardData } from "../../../models/HR-dashboard";

export interface GetDashboardDataUseCase {
  execute(): Promise<AdminDashboardData>;
}