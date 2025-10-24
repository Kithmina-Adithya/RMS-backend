import { CandidateRepository } from "../../interfaces/repositories/candidate-repository";
import { ApplicationRepository } from "../../interfaces/repositories/application-repository";
import { GetCandidateInterviewDetailsUseCase } from "../../interfaces/use-cases/candidate/get-candidate-interview-use-case";
import {  interview_details_scheduled } from "../../models/interview";
import { BadRequestError } from "../../../utils/Errors";
import { ErrorCodes } from "../../../config/error.codes";
import { ErrorTypes } from "../../../config/error.types";

export class GetCandidateInterviewDetails implements GetCandidateInterviewDetailsUseCase {
    applicationRepository: ApplicationRepository;

    constructor(applicationRepository: ApplicationRepository) {
        this.applicationRepository = applicationRepository;
    }

    async execute(application_id: number): Promise<interview_details_scheduled[]> {
        // Basic validation
        if (!application_id) {
            throw new BadRequestError(
                ErrorCodes.E13,
                "Application ID is required",
                true,
                ErrorTypes.DATA
            );
        }   

        //  check if the application exists
        const applicationExists = await this.applicationRepository.findById(application_id);
        if (!applicationExists) {
            throw new BadRequestError(
                ErrorCodes.E8,
                "Application does not exist",
                true,
                ErrorTypes.DATA 
            );
        }

        return this.applicationRepository.getInterviewDetails(application_id);
    }
}