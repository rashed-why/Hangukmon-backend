import { MigrationInterface, QueryRunner } from "typeorm";

export class AlterMemoEntity1755327963112 implements MigrationInterface {
    name = 'AlterMemoEntity1755327963112'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "memos" DROP CONSTRAINT "FK_94918f799118be75387242c2e6c"`);
        await queryRunner.query(`ALTER TABLE "memos" DROP CONSTRAINT "FK_dfebe348811cb2b20bc3e5c2679"`);
        await queryRunner.query(`ALTER TABLE "memos" DROP CONSTRAINT "FK_1326ceac31c36c08c0823dc9122"`);
        await queryRunner.query(`ALTER TABLE "memos" DROP CONSTRAINT "FK_308ffcbebaa3044755ebbb9a202"`);
        await queryRunner.query(`ALTER TABLE "memos" DROP CONSTRAINT "FK_aeaeee9d572f3c2b8b2c5bdb8b6"`);
        await queryRunner.query(`ALTER TABLE "memos" DROP CONSTRAINT "FK_dee4fa6dc0a3283afbf09e4d41e"`);
        await queryRunner.query(`ALTER TABLE "memos" DROP CONSTRAINT "FK_20cdb88a080346b010a64afdbf6"`);
        await queryRunner.query(`ALTER TABLE "memos" DROP CONSTRAINT "FK_fc5e056c14409384612f707af7a"`);
        await queryRunner.query(`ALTER TABLE "memos" DROP COLUMN "type"`);
        await queryRunner.query(`DROP TYPE "public"."memos_type_enum"`);
        await queryRunner.query(`ALTER TABLE "memos" DROP COLUMN "job_application_id"`);
        await queryRunner.query(`ALTER TABLE "memos" DROP COLUMN "school_application_id"`);
        await queryRunner.query(`ALTER TABLE "memos" DROP COLUMN "resume_id"`);
        await queryRunner.query(`ALTER TABLE "memos" DROP COLUMN "study_resume_id"`);
        await queryRunner.query(`ALTER TABLE "memos" DROP COLUMN "school_notice_id"`);
        await queryRunner.query(`ALTER TABLE "memos" DROP COLUMN "job_notice_id"`);
        await queryRunner.query(`ALTER TABLE "memos" DROP COLUMN "corporate_id"`);
        await queryRunner.query(`ALTER TABLE "memos" DROP COLUMN "school_id"`);
        await queryRunner.query(`ALTER TABLE "memos" DROP COLUMN "jobApplicationId"`);
        await queryRunner.query(`ALTER TABLE "memos" DROP COLUMN "schoolApplicationId"`);
        await queryRunner.query(`ALTER TABLE "memos" DROP COLUMN "resumeId"`);
        await queryRunner.query(`ALTER TABLE "memos" DROP COLUMN "studyResumeId"`);
        await queryRunner.query(`ALTER TABLE "memos" DROP COLUMN "schoolNoticeId"`);
        await queryRunner.query(`ALTER TABLE "memos" DROP COLUMN "jobNoticeId"`);
        await queryRunner.query(`ALTER TABLE "memos" DROP COLUMN "corporateId"`);
        await queryRunner.query(`ALTER TABLE "memos" DROP COLUMN "schoolId"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "memos" ADD "schoolId" character varying`);
        await queryRunner.query(`ALTER TABLE "memos" ADD "corporateId" character varying`);
        await queryRunner.query(`ALTER TABLE "memos" ADD "jobNoticeId" character varying`);
        await queryRunner.query(`ALTER TABLE "memos" ADD "schoolNoticeId" character varying`);
        await queryRunner.query(`ALTER TABLE "memos" ADD "studyResumeId" character varying`);
        await queryRunner.query(`ALTER TABLE "memos" ADD "resumeId" character varying`);
        await queryRunner.query(`ALTER TABLE "memos" ADD "schoolApplicationId" character varying`);
        await queryRunner.query(`ALTER TABLE "memos" ADD "jobApplicationId" character varying`);
        await queryRunner.query(`ALTER TABLE "memos" ADD "school_id" uuid`);
        await queryRunner.query(`ALTER TABLE "memos" ADD "corporate_id" uuid`);
        await queryRunner.query(`ALTER TABLE "memos" ADD "job_notice_id" uuid`);
        await queryRunner.query(`ALTER TABLE "memos" ADD "school_notice_id" uuid`);
        await queryRunner.query(`ALTER TABLE "memos" ADD "study_resume_id" uuid`);
        await queryRunner.query(`ALTER TABLE "memos" ADD "resume_id" uuid`);
        await queryRunner.query(`ALTER TABLE "memos" ADD "school_application_id" uuid`);
        await queryRunner.query(`ALTER TABLE "memos" ADD "job_application_id" uuid`);
        await queryRunner.query(`CREATE TYPE "public"."memos_type_enum" AS ENUM('resume', 'resume-study', 'school', 'school-notice', 'corporate', 'corporate-notice', 'school-application', 'job-application')`);
        await queryRunner.query(`ALTER TABLE "memos" ADD "type" "public"."memos_type_enum" NOT NULL`);
        await queryRunner.query(`ALTER TABLE "memos" ADD CONSTRAINT "FK_fc5e056c14409384612f707af7a" FOREIGN KEY ("job_application_id") REFERENCES "job_applications"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "memos" ADD CONSTRAINT "FK_20cdb88a080346b010a64afdbf6" FOREIGN KEY ("school_application_id") REFERENCES "school_applications"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "memos" ADD CONSTRAINT "FK_dee4fa6dc0a3283afbf09e4d41e" FOREIGN KEY ("resume_id") REFERENCES "resumes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "memos" ADD CONSTRAINT "FK_aeaeee9d572f3c2b8b2c5bdb8b6" FOREIGN KEY ("study_resume_id") REFERENCES "study_resumes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "memos" ADD CONSTRAINT "FK_308ffcbebaa3044755ebbb9a202" FOREIGN KEY ("school_notice_id") REFERENCES "school_notices"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "memos" ADD CONSTRAINT "FK_1326ceac31c36c08c0823dc9122" FOREIGN KEY ("job_notice_id") REFERENCES "job_notices"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "memos" ADD CONSTRAINT "FK_dfebe348811cb2b20bc3e5c2679" FOREIGN KEY ("corporate_id") REFERENCES "corporates"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "memos" ADD CONSTRAINT "FK_94918f799118be75387242c2e6c" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

}
