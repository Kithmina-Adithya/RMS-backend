import { Repository } from "typeorm";
import { RoleEntity } from "../../../infrastructure/entities/role-entity";

export interface RoleDataSource {
    getAll(): Promise<RoleEntity[]>;
    getById(id: number): Promise<RoleEntity | null>;
    create(role: Partial<RoleEntity>): Promise<RoleEntity>;
    update(id: number, role: Partial<RoleEntity>): Promise<RoleEntity | null>;
}

export class PostgreSQLRoleDataSource implements RoleDataSource {
  private roleRepository: Repository<RoleEntity>;

  constructor(roleRepository: Repository<RoleEntity>) {
    this.roleRepository = roleRepository;
  }

  async getAll(): Promise<RoleEntity[]> {
    return await this.roleRepository.find({
      order: {
        role_name: 'ASC'
      }
    });
  }

  async getById(id: number): Promise<RoleEntity | null> {
    const role = await this.roleRepository.findOne({
      where: { role_id: id }
    });
    return role || null;
  }

  async create(role: Partial<RoleEntity>): Promise<RoleEntity> {
    const newRole = this.roleRepository.create(role);
    return await this.roleRepository.save(newRole);
  }

  async update(id: number, roleData: Partial<RoleEntity>): Promise<RoleEntity | null> {
    await this.roleRepository.update(id, roleData);
    return await this.getById(id);
  }
}