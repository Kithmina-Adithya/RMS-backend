import { User } from "../../models/user";
import { UserRepository } from "../../interfaces/repositories/user-repository";
import { GetUserUseCase } from "../../interfaces/use-cases/user/get-user-use-case";

export class GetUser implements GetUserUseCase {
    userRepository: UserRepository;

    constructor(userRepository: UserRepository) {
        this.userRepository = userRepository;
    }

    async execute(id: number): Promise<User | null> {
        return this.userRepository.findById(id);
    }
}