import { HRDashboardData } from "../../../models/HR-dashboard";

export interface GetHRDashboardDataUseCase {
  execute(userId?: number): Promise<HRDashboardData>;
}