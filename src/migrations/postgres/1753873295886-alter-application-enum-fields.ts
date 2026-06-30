import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterApplicationEnumFields1753873295886
  implements MigrationInterface
{
  name = 'AlterApplicationEnumFields1753873295886';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TYPE "public"."resume_educations_graduationcategory_enum" RENAME TO "resume_educations_graduationcategory_enum_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."resume_educations_graduationcategory_enum" AS ENUM('high_school_graduation', 'college_graduation_2nd_3rd_year', 'college_graduation_4th_year', 'graduate_graduation')`,
    );
    await queryRunner.query(
      `ALTER TABLE "resume_educations" ALTER COLUMN "graduationCategory" TYPE "public"."resume_educations_graduationcategory_enum" USING "graduationCategory"::"text"::"public"."resume_educations_graduationcategory_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."resume_educations_graduationcategory_enum_old"`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."resume_educations_degree_enum" RENAME TO "resume_educations_degree_enum_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."resume_educations_degree_enum" AS ENUM('Associate_degree', 'Bachelor_degree', 'Master_degree', 'Doctorate')`,
    );
    await queryRunner.query(
      `ALTER TABLE "resume_educations" ALTER COLUMN "degree" TYPE "public"."resume_educations_degree_enum" USING "degree"::"text"::"public"."resume_educations_degree_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."resume_educations_degree_enum_old"`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."school_applications_status_enum" RENAME TO "school_applications_status_enum_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."school_applications_status_enum" AS ENUM('application_completed', 'document_supplementation', 'paper_work_passed', 'final_pass', 'failed')`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" ALTER COLUMN "status" TYPE "public"."school_applications_status_enum" USING "status"::"text"::"public"."school_applications_status_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" ALTER COLUMN "status" SET DEFAULT 'application_completed'`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."school_applications_status_enum_old"`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."job_application_educations_graduationcategory_enum" RENAME TO "job_application_educations_graduationcategory_enum_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."job_application_educations_graduationcategory_enum" AS ENUM('high_school_graduation', 'college_graduation_2nd_3rd_year', 'college_graduation_4th_year', 'graduate_graduation')`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_application_educations" ALTER COLUMN "graduationCategory" TYPE "public"."job_application_educations_graduationcategory_enum" USING "graduationCategory"::"text"::"public"."job_application_educations_graduationcategory_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."job_application_educations_graduationcategory_enum_old"`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."job_application_educations_degree_enum" RENAME TO "job_application_educations_degree_enum_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."job_application_educations_degree_enum" AS ENUM('Associate_degree', 'Bachelor_degree', 'Master_degree', 'Doctorate')`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_application_educations" ALTER COLUMN "degree" TYPE "public"."job_application_educations_degree_enum" USING "degree"::"text"::"public"."job_application_educations_degree_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."job_application_educations_degree_enum_old"`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."job_applications_status_enum" RENAME TO "job_applications_status_enum_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."job_applications_status_enum" AS ENUM('application_completed', 'document_supplementation', 'paper_work_passed', 'final_pass', 'failed')`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_applications" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_applications" ALTER COLUMN "status" TYPE "public"."job_applications_status_enum" USING "status"::"text"::"public"."job_applications_status_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_applications" ALTER COLUMN "status" SET DEFAULT 'application_completed'`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."job_applications_status_enum_old"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."job_applications_status_enum_old" AS ENUM('application completed', 'document supplementation', 'failed', 'final pass', 'paper work passed')`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_applications" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_applications" ALTER COLUMN "status" TYPE "public"."job_applications_status_enum_old" USING "status"::"text"::"public"."job_applications_status_enum_old"`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_applications" ALTER COLUMN "status" SET DEFAULT 'application completed'`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."job_applications_status_enum"`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."job_applications_status_enum_old" RENAME TO "job_applications_status_enum"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."job_application_educations_degree_enum_old" AS ENUM('Associate degree', 'Bachelor degree', 'Doctorate', 'Master degree')`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_application_educations" ALTER COLUMN "degree" TYPE "public"."job_application_educations_degree_enum_old" USING "degree"::"text"::"public"."job_application_educations_degree_enum_old"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."job_application_educations_degree_enum"`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."job_application_educations_degree_enum_old" RENAME TO "job_application_educations_degree_enum"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."job_application_educations_graduationcategory_enum_old" AS ENUM('college graduation (2nd or 3rd year)', 'college graduation (4th year)', 'graduate graduation', 'high school graduation')`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_application_educations" ALTER COLUMN "graduationCategory" TYPE "public"."job_application_educations_graduationcategory_enum_old" USING "graduationCategory"::"text"::"public"."job_application_educations_graduationcategory_enum_old"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."job_application_educations_graduationcategory_enum"`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."job_application_educations_graduationcategory_enum_old" RENAME TO "job_application_educations_graduationcategory_enum"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."school_applications_status_enum_old" AS ENUM('application completed', 'document supplementation', 'failed', 'final pass', 'paper work passed')`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" ALTER COLUMN "status" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" ALTER COLUMN "status" TYPE "public"."school_applications_status_enum_old" USING "status"::"text"::"public"."school_applications_status_enum_old"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" ALTER COLUMN "status" SET DEFAULT 'application completed'`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."school_applications_status_enum"`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."school_applications_status_enum_old" RENAME TO "school_applications_status_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "schools" ALTER COLUMN "characteristics_vi" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "schools" ALTER COLUMN "characteristics_en" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "schools" ALTER COLUMN "popularDepartments_vi" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "schools" ALTER COLUMN "popularDepartments_en" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "schools" ALTER COLUMN "introduction_vi" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "schools" ALTER COLUMN "introduction_en" DROP NOT NULL`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."resume_educations_degree_enum_old" AS ENUM('Associate degree', 'Bachelor degree', 'Doctorate', 'Master degree')`,
    );
    await queryRunner.query(
      `ALTER TABLE "resume_educations" ALTER COLUMN "degree" TYPE "public"."resume_educations_degree_enum_old" USING "degree"::"text"::"public"."resume_educations_degree_enum_old"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."resume_educations_degree_enum"`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."resume_educations_degree_enum_old" RENAME TO "resume_educations_degree_enum"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."resume_educations_graduationcategory_enum_old" AS ENUM('college graduation (2nd or 3rd year)', 'college graduation (4th year)', 'graduate graduation', 'high school graduation')`,
    );
    await queryRunner.query(
      `ALTER TABLE "resume_educations" ALTER COLUMN "graduationCategory" TYPE "public"."resume_educations_graduationcategory_enum_old" USING "graduationCategory"::"text"::"public"."resume_educations_graduationcategory_enum_old"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."resume_educations_graduationcategory_enum"`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."resume_educations_graduationcategory_enum_old" RENAME TO "resume_educations_graduationcategory_enum"`,
    );
  }
}
