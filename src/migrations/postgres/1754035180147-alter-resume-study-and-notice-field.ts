import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterResumeStudyAndNoticeField1754035180147
  implements MigrationInterface
{
  name = 'AlterResumeStudyAndNoticeField1754035180147';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "job_notices" DROP COLUMN "deadline"`);
    await queryRunner.query(
      `ALTER TABLE "school_notices" DROP COLUMN "deadline"`,
    );
    await queryRunner.query(
      `ALTER TABLE "study_resumes" ADD "proofOfUniversityAttendance" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "study_resumes" ADD "universityTranscript" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "study_resumes" ADD "certOfForeignNationalityFather" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_notices" ADD "deadlineStart" date NOT NULL DEFAULT ('now'::text)::date`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_notices" ADD "deadlineEnd" date NOT NULL DEFAULT CURRENT_DATE + INTERVAL '1 month'`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."job_notices_expose_enum" AS ENUM('expose', 'not_expose')`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_notices" ADD "expose" "public"."job_notices_expose_enum" NOT NULL DEFAULT 'expose'`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."job_notices_situation_enum" AS ENUM('expected', 'accepting', 'deadline')`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_notices" ADD "situation" "public"."job_notices_situation_enum" NOT NULL DEFAULT 'expected'`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_notices" ADD "deadlineStart" date NOT NULL DEFAULT ('now'::text)::date`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_notices" ADD "deadlineEnd" date NOT NULL DEFAULT CURRENT_DATE + INTERVAL '1 month'`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."school_notices_expose_enum" AS ENUM('expose', 'not_expose')`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_notices" ADD "expose" "public"."school_notices_expose_enum" NOT NULL DEFAULT 'expose'`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."school_notices_situation_enum" AS ENUM('expected', 'accepting', 'deadline')`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_notices" ADD "situation" "public"."school_notices_situation_enum" NOT NULL DEFAULT 'expected'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "school_notices" DROP COLUMN "situation"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."school_notices_situation_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_notices" DROP COLUMN "expose"`,
    );
    await queryRunner.query(`DROP TYPE "public"."school_notices_expose_enum"`);
    await queryRunner.query(
      `ALTER TABLE "school_notices" DROP COLUMN "deadlineEnd"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_notices" DROP COLUMN "deadlineStart"`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_notices" DROP COLUMN "situation"`,
    );
    await queryRunner.query(`DROP TYPE "public"."job_notices_situation_enum"`);
    await queryRunner.query(`ALTER TABLE "job_notices" DROP COLUMN "expose"`);
    await queryRunner.query(`DROP TYPE "public"."job_notices_expose_enum"`);
    await queryRunner.query(
      `ALTER TABLE "job_notices" DROP COLUMN "deadlineEnd"`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_notices" DROP COLUMN "deadlineStart"`,
    );
    await queryRunner.query(
      `ALTER TABLE "study_resumes" DROP COLUMN "certOfForeignNationalityFather"`,
    );
    await queryRunner.query(
      `ALTER TABLE "study_resumes" DROP COLUMN "universityTranscript"`,
    );
    await queryRunner.query(
      `ALTER TABLE "study_resumes" DROP COLUMN "proofOfUniversityAttendance"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_notices" ADD "deadline" date NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_notices" ADD "deadline" date NOT NULL`,
    );
  }
}
