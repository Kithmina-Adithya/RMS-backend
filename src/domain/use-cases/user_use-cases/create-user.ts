import { User, CreateUserRequest } from '../../models/user';
import { UserRepository } from '../../interfaces/repositories/user-repository';
import { CreateUserUseCase } from '../../interfaces/use-cases/sample/user/create-user-use-case'; 

export class CreateUser implements CreateUserUseCase {
    userRepository: UserRepository;

    constructor(userRepository: UserRepository){
        this.userRepository = userRepository;
    }

    async execute(userData: CreateUserRequest): Promise<User> {
    // Basic validation
    if (!userData.email || !userData.name || !userData.password) {
      throw new Error("Missing required fields");
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(userData.email)) {
      throw new Error("Invalid email format");
    }

    return await this.userRepository.create(userData);
  }
}