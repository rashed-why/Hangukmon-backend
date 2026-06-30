import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterAddCascadeDeleteToUser1754554050770
  implements MigrationInterface
{
  name = 'AlterAddCascadeDeleteToUser1754554050770';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "schools" DROP CONSTRAINT "FK_064066261e9f668bdf145f79dda"`,
    );

    await queryRunner.query(
      `ALTER TABLE "schools" ADD CONSTRAINT "FK_064066261e9f668bdf145f79dda" FOREIGN KEY ("createdBy") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "schools" DROP CONSTRAINT "FK_064066261e9f668bdf145f79dda"`,
    );
    await queryRunner.query(
      `ALTER TABLE "schools" ADD CONSTRAINT "FK_064066261e9f668bdf145f79dda" FOREIGN KEY ("createdBy") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }
}
