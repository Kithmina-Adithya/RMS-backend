import { User, CreateUserRequest } from '../../models/user';
import { UserRepository } from '../../interfaces/repositories/user-repository';
import { CreateUserUseCase } from '../../interfaces/use-cases/user/create-user-use-case'; 

export class CreateUser implements CreateUserUseCase {
    userRepository: UserRepository;

    constructor(userRepository: UserRepository){
        this.userRepository = userRepository;
    }

    async execute(userData: CreateUserRequest): Promise<User> {
    // Basic validation
    if (!userData.id || !userData.email || !userData.name || !userData.password) {
      throw new Error("Missing required fields");
    }

    // Validate ID format (should be a number like 300006)
    if (userData.id <= 0 || !Number.isInteger(userData.id)) {
      throw new Error("ID must be a positive integer");
    }

    // Check if ID already exists
    const existingUser = await this.userRepository.existsById(userData.id);
    if (existingUser) {
      throw new Error(`User with ID ${userData.id} already exists`);
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(userData.email)) {
      throw new Error("Invalid email format");
    }

    return await this.userRepository.create(userData);
  }
}