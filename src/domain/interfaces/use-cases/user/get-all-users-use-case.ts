import { User } from "../../../../models/user";

export interface GetAllUsersUseCase {
  execute(): Promise<User[]>;
}