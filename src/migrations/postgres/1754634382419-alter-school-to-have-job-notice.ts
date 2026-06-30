import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterSchoolToHaveJobNotice1754634382419
  implements MigrationInterface
{
  name = 'AlterSchoolToHaveJobNotice1754634382419';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "job_notices" DROP CONSTRAINT "FK_a7ca1383862a6ffcab385ffeef9"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."job_notices_type_enum" AS ENUM('corporate', 'school')`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_notices" ADD "type" "public"."job_notices_type_enum" NOT NULL DEFAULT 'corporate'`,
    );
    await queryRunner.query(`ALTER TABLE "job_notices" ADD "schoolId" uuid`);
    await queryRunner.query(
      `ALTER TABLE "job_notices" ADD CONSTRAINT "FK_a7ca1383862a6ffcab385ffeef9" FOREIGN KEY ("corporateId") REFERENCES "corporates"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_notices" ADD CONSTRAINT "FK_817045eb1a1c26de188602d40cc" FOREIGN KEY ("schoolId") REFERENCES "schools"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "job_notices" DROP CONSTRAINT "FK_817045eb1a1c26de188602d40cc"`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_notices" DROP CONSTRAINT "FK_a7ca1383862a6ffcab385ffeef9"`,
    );
    await queryRunner.query(`ALTER TABLE "job_notices" DROP COLUMN "schoolId"`);
    await queryRunner.query(`ALTER TABLE "job_notices" DROP COLUMN "type"`);
    await queryRunner.query(`DROP TYPE "public"."job_notices_type_enum"`);
    await queryRunner.query(
      `ALTER TABLE "job_notices" ADD CONSTRAINT "FK_a7ca1383862a6ffcab385ffeef9" FOREIGN KEY ("corporateId") REFERENCES "corporates"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }
}
