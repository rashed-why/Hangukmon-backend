import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterSchoolNoticeToAllowMultiple1754666099136
  implements MigrationInterface
{
  name = 'AlterSchoolNoticeToAllowMultiple1754666099136';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "school_notices" DROP COLUMN "specialities"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."school_notices_specialities_enum" AS ENUM('All Majors', 'Literature / Linguistics', 'Social Studies / Welfare', 'Psychology / Education', 'History / Culture', 'Business / Economics', 'Mechanical / Electrical Engineering', 'Architecture / Civil Engineering', 'Computer / IT', 'Chemistry / Life Science', 'Other Engineering', 'Medical / Health', 'Mathematics / Physics', 'Biological / Environmental Science', 'Design / Arts', 'Media / Performing Arts', 'Agriculture / Food', 'Environmental Engineering', 'Law', 'Public Safety', 'Special Studies & Others')`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_notices" ADD "specialities" "public"."school_notices_specialities_enum" array NOT NULL DEFAULT '{Agriculture / Food}'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "school_notices" DROP COLUMN "specialities"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."school_notices_specialities_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_notices" ADD "specialities" text NOT NULL`,
    );
  }
}
