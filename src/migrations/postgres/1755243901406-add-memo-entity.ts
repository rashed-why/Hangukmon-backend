import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddMemoEntity1755243901406 implements MigrationInterface {
  name = 'AddMemoEntity1755243901406';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."memos_type_enum" AS ENUM('resume', 'resume-study', 'school', 'school-notice', 'corporate', 'corporate-notice', 'school-application', 'job-application')`,
    );
    await queryRunner.query(
      `CREATE TABLE "memos" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "note" text NOT NULL, "type" "public"."memos_type_enum" NOT NULL, "userId" character varying NOT NULL, "jobApplicationId" character varying, "schoolApplicationId" character varying, "resumeId" character varying, "studyResumeId" character varying, "schoolNoticeId" character varying, "jobNoticeId" character varying, "corporateId" character varying, "schoolId" character varying, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "user_id" uuid, "job_application_id" uuid, "school_application_id" uuid, "resume_id" uuid, "study_resume_id" uuid, "school_notice_id" uuid, "job_notice_id" uuid, "corporate_id" uuid, "school_id" uuid, CONSTRAINT "PK_5f005ade603ff6ea114dcacde0b" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "memos" ADD CONSTRAINT "FK_02a58f5ea347fd252734336bb2e" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "memos" ADD CONSTRAINT "FK_fc5e056c14409384612f707af7a" FOREIGN KEY ("job_application_id") REFERENCES "job_applications"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "memos" ADD CONSTRAINT "FK_20cdb88a080346b010a64afdbf6" FOREIGN KEY ("school_application_id") REFERENCES "school_applications"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "memos" ADD CONSTRAINT "FK_dee4fa6dc0a3283afbf09e4d41e" FOREIGN KEY ("resume_id") REFERENCES "resumes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "memos" ADD CONSTRAINT "FK_aeaeee9d572f3c2b8b2c5bdb8b6" FOREIGN KEY ("study_resume_id") REFERENCES "study_resumes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "memos" ADD CONSTRAINT "FK_308ffcbebaa3044755ebbb9a202" FOREIGN KEY ("school_notice_id") REFERENCES "school_notices"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "memos" ADD CONSTRAINT "FK_1326ceac31c36c08c0823dc9122" FOREIGN KEY ("job_notice_id") REFERENCES "job_notices"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "memos" ADD CONSTRAINT "FK_dfebe348811cb2b20bc3e5c2679" FOREIGN KEY ("corporate_id") REFERENCES "corporates"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "memos" ADD CONSTRAINT "FK_94918f799118be75387242c2e6c" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "memos" DROP CONSTRAINT "FK_94918f799118be75387242c2e6c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "memos" DROP CONSTRAINT "FK_dfebe348811cb2b20bc3e5c2679"`,
    );
    await queryRunner.query(
      `ALTER TABLE "memos" DROP CONSTRAINT "FK_1326ceac31c36c08c0823dc9122"`,
    );
    await queryRunner.query(
      `ALTER TABLE "memos" DROP CONSTRAINT "FK_308ffcbebaa3044755ebbb9a202"`,
    );
    await queryRunner.query(
      `ALTER TABLE "memos" DROP CONSTRAINT "FK_aeaeee9d572f3c2b8b2c5bdb8b6"`,
    );
    await queryRunner.query(
      `ALTER TABLE "memos" DROP CONSTRAINT "FK_dee4fa6dc0a3283afbf09e4d41e"`,
    );
    await queryRunner.query(
      `ALTER TABLE "memos" DROP CONSTRAINT "FK_20cdb88a080346b010a64afdbf6"`,
    );
    await queryRunner.query(
      `ALTER TABLE "memos" DROP CONSTRAINT "FK_fc5e056c14409384612f707af7a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "memos" DROP CONSTRAINT "FK_02a58f5ea347fd252734336bb2e"`,
    );
    await queryRunner.query(`DROP TABLE "memos"`);
    await queryRunner.query(`DROP TYPE "public"."memos_type_enum"`);
  }
}
