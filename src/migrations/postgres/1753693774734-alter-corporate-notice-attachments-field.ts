import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterCorporateNoticeAttachmentsField1753693774734
  implements MigrationInterface
{
  name = 'AlterCorporateNoticeAttachmentsField1753693774734';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "job_notices" DROP COLUMN "attachments_en"`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_notices" DROP COLUMN "attachments_vi"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_notices" DROP COLUMN "attachments_en"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_notices" DROP COLUMN "attachments_vi"`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_notices" ADD "documentationForms" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_notices" ADD "documentationForms" text`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "school_notices" DROP COLUMN "documentationForms"`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_notices" DROP COLUMN "documentationForms"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_notices" ADD "attachments_vi" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_notices" ADD "attachments_en" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_notices" ADD "attachments_vi" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_notices" ADD "attachments_en" text`,
    );
  }
}
