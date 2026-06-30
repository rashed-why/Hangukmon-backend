import { MigrationInterface, QueryRunner } from 'typeorm';

export class ModifySchoolNoticeTable1752852035294
  implements MigrationInterface
{
  name = 'ModifySchoolNoticeTable1752852035294';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "school_notices" ADD "address" text`);
    await queryRunner.query(
      `ALTER TABLE "school_notices" ADD "address_en" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_notices" ADD "address_vi" text`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "school_notices" DROP COLUMN "address_vi"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_notices" DROP COLUMN "address_en"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_notices" DROP COLUMN "address"`,
    );
  }
}
