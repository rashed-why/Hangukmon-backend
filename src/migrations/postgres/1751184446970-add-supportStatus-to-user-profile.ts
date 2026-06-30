import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddSupportStatusToUserProfile1751184446970
  implements MigrationInterface
{
  name = 'AddSupportStatusToUserProfile1751184446970';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "user_profiles" ADD "study_abroad_support_status" jsonb NOT NULL DEFAULT '{"application_completed":0,"document_supplication":0,"paper_work_passed":0,"final_pass":0,"failed":0}'`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_profiles" ADD "employment_support_status" jsonb NOT NULL DEFAULT '{"application_completed":0,"document_supplication":0,"paper_work_passed":0,"final_pass":0,"failed":0}'`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_profiles" ADD "resume_completion_rate" integer NOT NULL DEFAULT '0'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "user_profiles" DROP COLUMN "resume_completion_rate"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_profiles" DROP COLUMN "employment_support_status"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_profiles" DROP COLUMN "study_abroad_support_status"`,
    );
  }
}
