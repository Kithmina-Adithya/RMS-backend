import { SampleRepository } from "../interfaces/repositories/sample-repository";
import { GetOneSampleUseCase } from "../interfaces/use-cases/sample/get-one-sample-use-case";
import { SampleResponseModel } from "../models/sample";

export class GetOneSample implements GetOneSampleUseCase {
    sampleRepository: SampleRepository;
    constructor(sampleRepository: SampleRepository) {
        this.sampleRepository = sampleRepository;
    }

    async execute(id: number): Promise<SampleResponseModel | null> {
        try {
            return await this.sampleRepository.getSample(id);
        } catch (error) {
            throw error;
        }
    }
}