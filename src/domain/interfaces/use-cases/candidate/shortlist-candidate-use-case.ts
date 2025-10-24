export interface ShortlistCandidateUseCase {
    execute(application_id: number, status: string): Promise<boolean>;
}