import { SampleRepository } from "../interfaces/repositories/sample-repository";
import { CreateSampleUseCase } from "../interfaces/use-cases/sample/create-sample-use-case";
import {
    SampleCreateRequestModel,
    SampleResponseModel,
} from "../models/sample";

export class CreateSample implements CreateSampleUseCase {
    sampleRepository: SampleRepository;
    constructor(sampleRepository: SampleRepository) {
        this.sampleRepository = sampleRepository;
    }

    async execute(
        data: SampleCreateRequestModel
    ): Promise<SampleResponseModel | null> {
        try {
            return await this.sampleRepository.createSample(data);
        } catch (error) {
            throw error;
        }
    }
}
