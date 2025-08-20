import { RoleEntity } from "../../../infrastructure/entities/role-entity";
import { RoleDataSource } from "../../../data/data-sources/postgresql/role-data-source";

export interface RoleRepository {
  getAllRoles(): Promise<RoleEntity[]>;
  getRoleById(id: number): Promise<RoleEntity | null>;
  createRole(role: Partial<RoleEntity>): Promise<RoleEntity>;
  updateRole(id: number, role: Partial<RoleEntity>): Promise<RoleEntity | null>;
}

export class RoleRepositoryImpl implements RoleRepository {
  private roleDataSource: RoleDataSource;

  constructor(roleDataSource: RoleDataSource) {
    this.roleDataSource = roleDataSource;
  }

  async getAllRoles(): Promise<RoleEntity[]> {
    return await this.roleDataSource.getAll();
  }

  async getRoleById(id: number): Promise<RoleEntity | null> {
    return await this.roleDataSource.getById(id);
  }

  async createRole(role: Partial<RoleEntity>): Promise<RoleEntity> {
    return await this.roleDataSource.create(role);
  }

  async updateRole(id: number, role: Partial<RoleEntity>): Promise<RoleEntity | null> {
    return await this.roleDataSource.update(id, role);
  }
}