import { ErrorCodes } from "../../../config/error.codes";
import { ErrorTypes } from "../../../config/error.types";
import { BadRequestError, NotFoundError } from "../../../utils/Errors";
import { UserRepository } from "../../interfaces/repositories/user-repository";
import { DeleteUserUseCase } from "../../interfaces/use-cases/user/delete-user-use-case";

export class DeleteUser implements DeleteUserUseCase {
  userRepository: UserRepository;

  constructor(userRepository: UserRepository) {
    this.userRepository = userRepository;
  }

  async execute(id: number): Promise<boolean> {
    if (!id || id <= 0) {
      throw new BadRequestError(
          ErrorCodes.E2,
          "Invalid user ID: ID must be a positive integer",
          true,
          ErrorTypes.DATA
        );
    }

    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundError(
          ErrorCodes.E3,
          `User with ID ${id} not found`,
          true,
          ErrorTypes.DATA
        );
    }

    return await this.userRepository.delete(id);
  }
}