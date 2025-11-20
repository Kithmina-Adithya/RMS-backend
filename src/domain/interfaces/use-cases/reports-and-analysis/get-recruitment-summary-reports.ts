import { RecruitmentSummaryReportData } from "../../../models/reports-and-analysis";

export interface GetRecruitmentSummaryReportsUseCase {
    execute(): Promise<RecruitmentSummaryReportData>;
}
