import { SubmitApplicationUseCase } from "../../interfaces/use-cases/career-page/submit-application-usecase";
import { CareerPageRepositoryImpl } from "../../repositories/career-page-repository";
import { ApplicationEntity } from "../../../infrastructure/entities/application-entity";

/** pick one selector with probability inversely proportional to current load */
function pickWeightedByLowLoad(
  loads: Array<{ selectorId: number; userId: number; load: number }>
): { selectorId: number; userId: number } | null {
  if (!loads.length) return null;
  const maxLoad = Math.max(...loads.map(l => l.load));
  const weights = loads.map(l => ({
    sel: { selectorId: l.selectorId, userId: l.userId },
    w: (maxLoad - l.load + 1) // lowest load => highest weight
  }));
  const total = weights.reduce((s, x) => s + x.w, 0);
  let r = Math.random() * total;
  for (const item of weights) {
    if ((r -= item.w) <= 0) return item.sel;
  }
  return weights[weights.length - 1].sel;
}

export class SubmitApplication implements SubmitApplicationUseCase {
  private repo: CareerPageRepositoryImpl;

  constructor(repo: CareerPageRepositoryImpl) {
    this.repo = repo;
  }

  async execute({
  candidate_id,
  vacancy_id,
  cover_letter_link,
  CV_PDF_link,
}: {
  candidate_id: number;
  vacancy_id: number;
  cover_letter_link?: string | null;
  CV_PDF_link: string;
}): Promise<ApplicationEntity> {
  // 1) Validate existence
  const candidate = await this.repo.findCandidateById(candidate_id);
  if (!candidate) throw new Error("Candidate not found.");

  const vacancy = await this.repo.findVacancyById(vacancy_id);
  if (!vacancy) throw new Error("Vacancy not found.");
  if (vacancy.status !== "Active") throw new Error("Vacancy is not Active.");

  const existingApplication = await this.repo.findExistingApplication(candidate_id, vacancy_id);
  if (existingApplication) {
    throw new Error("You have already submitted an application for this vacancy.");
  }

  // 2) Create application (status Pending)
  const application = await this.repo.createApplication({
    candidate_id,
    vacancy_id,
    job_profile_id: vacancy.job_profile_id,
    status: "Pending",
    CV_PDF_link,
    Cover_Letter_Link: cover_letter_link || undefined, // ✅ pass correctly here
  });

  // 3) Auto-assign selector (weighted)
  const loads = await this.repo.getSelectorLoadsForVacancy(vacancy_id);
  const chosen = pickWeightedByLowLoad(loads);
  if (chosen) {
    await this.repo.setApplicationSelector(application.application_id, chosen.userId);
    (application as any).selector_id = chosen.userId;
  }

  return application;
  }
}
