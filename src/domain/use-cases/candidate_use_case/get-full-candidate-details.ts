import { GetFullCandidateDetails } from "../../models/candidate";
import { GetCandidateFullDetailsUseCase } from "../../interfaces/use-cases/candidate/get-candidate-full-details";
import { BadRequestError } from "../../../utils/Errors";
import { ErrorCodes } from "../../../config/error.codes";
import { ErrorMessages } from "../../../config/error.messages";
import { ErrorTypes } from "../../../config/error.types";
import { ApplicationRepository } from "../../interfaces/repositories/application-repository";
import { CandidateRepository } from "../../interfaces/repositories/candidate-repository";

export class GetFullCandidateDetailsImpl implements GetCandidateFullDetailsUseCase {
    candidateRepository: CandidateRepository;
    applicationRepository: ApplicationRepository;

    constructor(candidateRepository: CandidateRepository, applicationRepository: ApplicationRepository) {
        this.candidateRepository = candidateRepository;
        this.applicationRepository = applicationRepository;
    }
    
    async execute(application_id: number): Promise<GetFullCandidateDetails> {
        // check application_id is there
        if (!application_id) {
            throw new BadRequestError(
                ErrorCodes.E13,
                ErrorMessages.E13,
                true,
                ErrorTypes.DATA
            );
        }

        // Check the application_id is valid in the database
        const applicationDetails = await this.applicationRepository.findById(application_id);
        if (!applicationDetails) {
            throw new BadRequestError(
                ErrorCodes.E14,
                "Application ID does not exist",
                true,
                ErrorTypes.DATA
            );
        }

        const all_candidate_details = await this.candidateRepository.getFullCandidateDetails(application_id);
        return all_candidate_details;
    }
            
}
