import { RoleEntity } from "../../../infrastructure/entities/role-entity";
import { RoleRepository } from "../../interfaces/repositories/role-repository";

export class GetAllRoles {
  private roleRepository: RoleRepository;

  constructor(roleRepository: RoleRepository) {
    this.roleRepository = roleRepository;
  }

  async execute(): Promise<RoleEntity[]> {
    try {
      const roles = await this.roleRepository.getAllRoles();
      
      // Filter out inactive roles if needed (optional)
      // return roles.filter(role => role.is_active);
      
      return roles;
    } catch (error) {
      throw new Error(`Failed to retrieve roles: ${error}`);
    }
  }
}