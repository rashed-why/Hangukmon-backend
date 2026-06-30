import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterJobNoticeFieldForAddress1753187123228
  implements MigrationInterface
{
  name = 'AlterJobNoticeFieldForAddress1753187123228';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "job_notices" ADD "address" text`);
    await queryRunner.query(`ALTER TABLE "job_notices" ADD "address_en" text`);
    await queryRunner.query(`ALTER TABLE "job_notices" ADD "address_vi" text`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "job_notices" DROP COLUMN "address_vi"`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_notices" DROP COLUMN "address_en"`,
    );
    await queryRunner.query(`ALTER TABLE "job_notices" DROP COLUMN "address"`);
  }
}
