import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterResumeForSalaryType1755776192464
  implements MigrationInterface
{
  name = 'AlterResumeForSalaryType1755776192464';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "resumes" ADD "salaryType" character varying NOT NULL DEFAULT 'Direct'`,
    );
    await queryRunner.query(
      `ALTER TABLE "resumes" ALTER COLUMN "desiredSalary" DROP NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "resumes" ALTER COLUMN "desiredSalary" SET NOT NULL`,
    );

    await queryRunner.query(`ALTER TABLE "resumes" DROP COLUMN "salaryType"`);
  }
}
