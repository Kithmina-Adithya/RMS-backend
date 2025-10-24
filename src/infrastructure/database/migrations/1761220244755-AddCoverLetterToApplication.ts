import { MigrationInterface, QueryRunner, TableColumn } from "typeorm";

export class AddCoverLetterToApplication1761220244755 implements MigrationInterface {
  name = "AddCoverLetterToApplication1761220244755";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // ✅ Just add the new column
    await queryRunner.addColumn(
      "application",
      new TableColumn({
        name: "cover_letter",
        type: "text",
        isNullable: true,
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // ✅ Remove the column if migration is reverted
    await queryRunner.dropColumn("application", "cover_letter");
  }
}
