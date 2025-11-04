import { AllUsersReportData } from "../../../models/reports-and-analysis";

export interface GetAllUserReportsUseCase {
    execute(): Promise<AllUsersReportData[]>;
}