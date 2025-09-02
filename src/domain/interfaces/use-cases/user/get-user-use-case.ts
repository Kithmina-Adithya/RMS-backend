import { User } from "../../../models/user";

export interface GetUserUseCase {
  execute(id: number): Promise<User | null>;
}