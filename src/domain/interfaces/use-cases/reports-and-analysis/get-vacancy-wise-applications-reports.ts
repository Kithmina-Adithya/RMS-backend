import { VacancyWiseApplicationsReportData } from "../../../models/reports-and-analysis";

export interface GetVacancyWiseApplicationsReportsUseCase {
    execute(): Promise<VacancyWiseApplicationsReportData[]>;
}
