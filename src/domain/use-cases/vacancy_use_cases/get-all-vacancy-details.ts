import { VacancyCard, Vacancy, VacancyCandidatePage} from "../../models/vacancy";
import { VacancyDataSource } from "../../../data/interfaces/vacancy-datasource";
import { UserRepositoryImpl } from "../../repositories/user-repository";
import { SelectorInfo } from "../../models/selector";
import { ApplicationInfo } from "../../models/applications";
import { BadRequestError } from "../../../utils/Errors";
import { ErrorCodes } from "../../../config/error.codes";
import { ErrorTypes } from "../../../config/error.types";
import { ApplicationDataSource } from "../../../data/interfaces/application-datasource";

export class GetAllVacancyCardsUseCase {
  constructor(
    private vacancyRepository: VacancyDataSource
  ) {}

  async execute(): Promise<VacancyCard[]> {
    return this.vacancyRepository.getAllVacancyDetails();
  }
}

export class GetVacancyByIdUseCase{
  constructor(private vacancyRepository: VacancyDataSource){}

  async execute(vacancyId: number): Promise<Vacancy | null> {
    return this.vacancyRepository.getVacancyById(vacancyId);
  }
}

export class GetVacancyByDepartmentIdUseCase{
  constructor(private vacancyRepository: VacancyDataSource){}

  async execute(departmentId: number): Promise<VacancyCard[]> {
    return this.vacancyRepository.getVacanciesByDepartmentId(departmentId);
  }
}

export class GetSelectorsByVacancyIdUseCase{
  constructor(
    private vacancyRepository: VacancyDataSource, 
    private userRepository: UserRepositoryImpl
  ){}

  async execute(vacancyId: number): Promise<SelectorInfo[]> {
    // Get selector user IDs from the vacancy/selector table
    const selectorUserIds = await this.vacancyRepository.getSelectorIdsByVacancyId(vacancyId);
    
    if (!selectorUserIds || selectorUserIds.length === 0) {
      return [];
    }

    // Fetch user details for each selector
    const selectorDetails = await Promise.all(
      selectorUserIds.map(async (userId) => {
        const user = await this.userRepository.findById(userId);
        if (user) {
          return {
            id: user.id,
            name: user.name,
            email: user.email
          };
        }
        return null;
      })
    );

    // Filter out any null values (in case some users weren't found)
    return selectorDetails.filter((selector): selector is SelectorInfo => selector !== null);
  }
}

export class GetApplicationIdsByVacancyIdUseCase {
  constructor(private vacancyRepository: VacancyDataSource, private applicationRepository: ApplicationDataSource) {}

  async execute(vacancyId: number): Promise<ApplicationInfo[]> {

    // check the vacancy exists
    const vacancy = await this.vacancyRepository.getVacancyById(vacancyId);
    if(!vacancy){
      throw new BadRequestError(
        ErrorCodes.E8,
        "Vacancy not found",
        true,
        ErrorTypes.DATA
      );
    } 

    // get the job profile id from the vacancy
    const jobProfileId = vacancy.job_profile_id;

    // check the job profile id exists
    if(!jobProfileId){
      throw new BadRequestError(
        ErrorCodes.E8,
        "Job Profile not found for the vacancy",  
        true,
        ErrorTypes.DATA
      );
    }

    // get the application details using the job profile id
    const applicationIds = await this.applicationRepository.getApplicationDetailsByJobProfileId(jobProfileId);
    

    return applicationIds;
  }
}

export class GetActiveVacanciesUseCase {
  constructor(private vacancyRepository: VacancyDataSource) {}

  async execute(): Promise<VacancyCandidatePage[]> {
    const activeVacancies = await this.vacancyRepository.getActiveVacancies();
    return activeVacancies;
  }
}

export class GetAllVacanciesUseCase {
  constructor(private vacancyRepository: VacancyDataSource) {}
  async execute(): Promise<VacancyCandidatePage[]> {
    const allVacancies = await this.vacancyRepository.getAllVacancies();
    return allVacancies;
  }
}

export class GetActiveVacanciesByDepartmentIdUseCase {
  constructor(private vacancyRepository: VacancyDataSource) {}

  async execute(departmentId: number): Promise<VacancyCandidatePage[]> {
    const activeVacancies = await this.vacancyRepository.getActiveVacanciesByDepartmentId(departmentId);
    return activeVacancies;
  }
}