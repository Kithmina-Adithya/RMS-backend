import { MigrationInterface, QueryRunner, Table, TableForeignKey } from 'typeorm';

export class CreateFeatureRoleTable1692670000000 implements MigrationInterface {
    name = 'CreateFeatureRoleTable1692670000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Create feature_role junction table
        await queryRunner.createTable(
            new Table({
                name: 'feature_role',
                columns: [
                    {
                        name: 'feature_id',
                        type: 'varchar',
                        length: '10',
                        isPrimary: true,
                        isNullable: false,
                    },
                    {
                        name: 'role_id',
                        type: 'integer',
                        isPrimary: true,
                        isNullable: false,
                    },
                ],
            }),
            true
        );

        // Add foreign key constraints
        await queryRunner.createForeignKey('feature_role', new TableForeignKey({
            columnNames: ['feature_id'],
            referencedColumnNames: ['feature_id'],
            referencedTableName: 'features',
            onDelete: 'CASCADE',
            onUpdate: 'CASCADE',
            name: 'FK_feature_role_feature'
        }));

        await queryRunner.createForeignKey('feature_role', new TableForeignKey({
            columnNames: ['role_id'],
            referencedColumnNames: ['role_id'],
            referencedTableName: 'roles',
            onDelete: 'CASCADE',
            onUpdate: 'CASCADE',
            name: 'FK_feature_role_role'
        }));

        // add the initial data
        // await queryRunner.query(`
        //     INSERT INTO feature_role (feature_id, role_id) VALUES 
        //     ('UA001', 1),
        //     ('UA002', 1),
        //     ('UA003', 1),
        //     ('UA004', 1),
        //     ('RA001', 1),
        //     ('RA002', 1),
        //     ('RA003', 1),
        //     ('RA004', 1),
        //     ('AL001', 1),
        //     ('DA001', 1),
        //     ('UM001', 1),
        //     ('DM001', 1)
        // `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropForeignKey('feature_role', 'FK_feature_role_feature');
        await queryRunner.dropForeignKey('feature_role', 'FK_feature_role_role');
        await queryRunner.dropTable('feature_role');
    }
}