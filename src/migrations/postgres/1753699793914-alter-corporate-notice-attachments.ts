import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterCorporateNoticeAttachments1753699793914
  implements MigrationInterface
{
  name = 'AlterCorporateNoticeAttachments1753699793914';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "job_notices" ADD "additionalDocuments" jsonb`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "job_notices" DROP COLUMN "additionalDocuments"`,
    );
  }
}
