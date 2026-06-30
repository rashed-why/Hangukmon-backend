import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterAnnouncementImageField1753359549812
  implements MigrationInterface
{
  name = 'AlterAnnouncementImageField1753359549812';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "job_notices" DROP COLUMN "image"`);
    await queryRunner.query(`ALTER TABLE "job_notices" ADD "image" text`);
    await queryRunner.query(`ALTER TABLE "school_notices" DROP COLUMN "image"`);
    await queryRunner.query(`ALTER TABLE "school_notices" ADD "image" text`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "school_notices" DROP COLUMN "image"`);
    await queryRunner.query(
      `ALTER TABLE "school_notices" ADD "image" character varying`,
    );
    await queryRunner.query(`ALTER TABLE "job_notices" DROP COLUMN "image"`);
    await queryRunner.query(
      `ALTER TABLE "job_notices" ADD "image" character varying`,
    );
  }
}
