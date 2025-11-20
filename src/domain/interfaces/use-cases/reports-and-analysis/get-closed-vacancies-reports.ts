import { ClosedVacanciesReportData } from "../../../models/reports-and-analysis";

export interface GetClosedVacanciesReportsUseCase {
    execute(): Promise<ClosedVacanciesReportData[]>;
}
