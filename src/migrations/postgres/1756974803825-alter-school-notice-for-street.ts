import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterSchoolNoticeForStreet1756974803825
  implements MigrationInterface
{
  name = 'AlterSchoolNoticeForStreet1756974803825';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "school_notices" ADD "street" text`);
    await queryRunner.query(`ALTER TABLE "resumes" DROP COLUMN "salaryType"`);
    await queryRunner.query(
      `CREATE TYPE "public"."resumes_salarytype_enum" AS ENUM('Direct', 'Consultation')`,
    );
    await queryRunner.query(
      `ALTER TABLE "resumes" ADD "salaryType" "public"."resumes_salarytype_enum" NOT NULL DEFAULT 'Direct'`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "membershipStatus" SET DEFAULT 'normal'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "membershipStatus" SET DEFAULT 'pending'`,
    );
    await queryRunner.query(`ALTER TABLE "resumes" DROP COLUMN "salaryType"`);
    await queryRunner.query(`DROP TYPE "public"."resumes_salarytype_enum"`);
    await queryRunner.query(
      `ALTER TABLE "resumes" ADD "salaryType" character varying NOT NULL DEFAULT 'Direct'`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_notices" DROP COLUMN "street"`,
    );
  }
}
