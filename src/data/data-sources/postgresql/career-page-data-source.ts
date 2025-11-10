import { Repository } from "typeorm";
import { CandidateEntity } from "../../../infrastructure/entities/candidates-entity";
import { Candidate } from "../../../domain/models/candidate";
import { CandidatePublicDataSource, VacancyPublicDataSource, CareerPageDataSource, ApplicationDataSource } from "../../interfaces/career-page-datasource";
import { VacancyEntity } from "../../../infrastructure/entities/vacancy-entity";
import { ApplicationEntity } from "../../../infrastructure/entities/application-entity";
import { SelectorEntity } from "../../../infrastructure/entities/selectors-entity";


export class CandidatePublicDataSourceImpl implements CandidatePublicDataSource {
  constructor(private readonly repo: Repository<CandidateEntity>) {}

  async findByEmail(email: string): Promise<Candidate | null> {
    return await this.repo.findOne({ where: { email } });
  }

  async findByPhoneNumber(phone: string): Promise<Candidate | null> {
    return await this.repo.findOne({ where: { phone_number: phone } });
  }

  async createWithPassword(input: {
    name: string;
    email: string;
    phone_number?: string;
    password_hash: string;
    status?: string;
  }): Promise<Candidate> {
    const entity = this.repo.create({
      name: input.name,
      email: input.email,
      phone_number: input.phone_number,
      status: input.status ?? "Active",
      // IMPORTANT: your CandidateEntity has "password" column
      password: input.password_hash,
    });
    return await this.repo.save(entity);
  }
}


export class VacancyPublicDataSourceImpl implements VacancyPublicDataSource {
  constructor(private readonly repo: Repository<VacancyEntity>) {}

  async getActiveVacanciesWithDetails(): Promise<any[]> {
    const vacancies = await this.repo
      .createQueryBuilder("vacancy")
      .leftJoinAndSelect("vacancy.jobProfile", "jobProfile")
      .leftJoinAndSelect("jobProfile.department", "department")
      .leftJoinAndSelect("vacancy.applications", "application")
      .where("vacancy.status = :status", { status: "Active" })
      .orderBy("vacancy.created_at", "DESC")
      .getMany();

    return vacancies.map((v) => {
      const recruited = v.applications
        ? v.applications.filter((a: any) => a.status === "Recruited").length
        : 0;

      return {
        vacancy_id: v.vacancy_id,
        title: v.jobProfile?.job_profile_title || "Untitled",
        department_name: v.jobProfile?.department?.department_name || null,
        description: v.jobProfile?.description || null,
        requirements: v.jobProfile?.requirements || null,
        job_type: v.job_type,
        work_location_type: v.work_location_type,
        additional_details: v.additional_details || null,
        start_date: v.start_date,
        end_date: v.end_date,
        status: v.status,
        recruited,
        count: v.count,
        skills: v.jobProfile?.skills || null,
        values: v.jobProfile?.values || null,
        knowledge: v.jobProfile?.knowledge || null,
        experience: v.jobProfile?.experience || null,
        certifications: v.jobProfile?.certifications || null,
        created_at: v.created_at,
      };
    });
  }
}

export class CareerPageDataSourceImpl implements CareerPageDataSource {
  private candidateRepo: Repository<CandidateEntity>;
  private vacancyRepo: Repository<VacancyEntity>;
  private applicationRepo: Repository<ApplicationEntity>;
  private selectorRepo: Repository<SelectorEntity>;

  constructor(
    candidateRepo: Repository<CandidateEntity>,
    vacancyRepo: Repository<VacancyEntity>,
    applicationRepo: Repository<ApplicationEntity>,
    selectorRepo: Repository<SelectorEntity>
  ) {
    this.candidateRepo = candidateRepo;
    this.vacancyRepo = vacancyRepo;
    this.applicationRepo = applicationRepo;
    this.selectorRepo = selectorRepo;
  }

  async findCandidateById(candidate_id: number): Promise<CandidateEntity | null> {
    return this.candidateRepo.findOne({ where: { candidate_id } });
  }

  async findVacancyById(vacancy_id: number): Promise<VacancyEntity | null> {
    return this.vacancyRepo.findOne({
      where: { vacancy_id },
      relations: ["jobProfile"],
    });
  }

  async createApplication(data: Partial<ApplicationEntity>): Promise<ApplicationEntity> {
    const app = this.applicationRepo.create(data);
    return await this.applicationRepo.save(app);
  }

  async getSelectorLoadsForVacancy(
    vacancy_id: number
  ): Promise<Array<{ selectorId: number; userId: number; load: number }>> {
    // 1) all selectors configured for this vacancy
    const selectors = await this.selectorRepo.find({
      where: { vacancy_id },
      relations: ["user"],
    });
    if (!selectors.length) return [];

    // 2) current load per selector (how many applications assigned to this user for this vacancy)
    const loadsRaw = await this.applicationRepo
      .createQueryBuilder("a")
      .select("a.selector_id", "userId")
      .addSelect("COUNT(*)", "load")
      .where("a.vacancy_id = :vacancy_id", { vacancy_id })
      .andWhere("a.selector_id IS NOT NULL")
      .groupBy("a.selector_id")
      .getRawMany<{ userId: string; load: string }>();

    const loadMap = new Map<number, number>();
    for (const row of loadsRaw) {
      loadMap.set(Number(row.userId), Number(row.load));
    }

    return selectors.map((s) => ({
      selectorId: s.id,
      userId: s.userId,
      load: loadMap.get(s.userId) ?? 0,
    }));
  }

  async setApplicationSelector(application_id: number, userId: number): Promise<void> {
    await this.applicationRepo.update(
      { application_id },
      { selector_id: userId }
    );
  }

  async findExistingApplication(candidate_id: number, vacancy_id: number): Promise<ApplicationEntity | null> {
  return await this.applicationRepo.findOne({
    where: { candidate_id, vacancy_id },
  });
}


  async getApplicationsByCandidate(candidate_id: number): Promise<ApplicationEntity[]> {
  return await this.applicationRepo.find({
    where: { candidate_id },
    relations: [
      "vacancy",
      "vacancy.jobProfile",
      "vacancy.jobProfile.department",
      "interviews",
      "interviews.interviewProcess"
    ],
    order: { created_at: "DESC" },
  });
}

}