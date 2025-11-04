import { AllCandidatesReportData } from "../../../models/reports-and-analysis";

export interface GetAllCandidatesReportUseCase {
    execute(): Promise<AllCandidatesReportData[]>;
}