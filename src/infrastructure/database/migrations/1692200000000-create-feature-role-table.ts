import { MigrationInterface, QueryRunner, Table, TableForeignKey } from 'typeorm';

export class CreateFeatureRoleTable1692200000000 implements MigrationInterface {
    name = 'CreateFeatureRoleTable1692200000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Create feature_role junction table
        await queryRunner.createTable(
            new Table({
                name: 'feature_role',
                columns: [
                    {
                        name: 'feature_id',
                        type: 'integer',
                        isNullable: false,
                    },
                    {
                        name: 'role_id',
                        type: 'integer',
                        isNullable: false,
                    },
                ],
            }),
            true
        );

        // Add composite primary key
        // await queryRunner.createPrimaryKey('feature_role', ['feature_id', 'role_id']);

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
        //     (1, 1),
        //     (2, 1),
        //     (3, 1),
        //     (4, 1),
        //     (5, 1),
        //     (6, 1),
        //     (7, 1),
        //     (8, 1),
        //     (9, 1),
        //     (10, 1),
        //     (11, 1),
        //     (12, 1),
        //     (15, 1)
        // `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropForeignKey('feature_role', 'FK_feature_role_feature');
        await queryRunner.dropForeignKey('feature_role', 'FK_feature_role_role');
        await queryRunner.dropTable('feature_role');
    }
}