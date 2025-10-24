import { ApplicationEntity } from "../../../../infrastructure/entities/application-entity";

export interface SubmitApplicationUseCase {
  execute(data: {
    candidate_id: number;
    vacancy_id: number;
    CV_PDF_link: string;
    cover_letter_link?: string | null;
  }): Promise<ApplicationEntity>;
}