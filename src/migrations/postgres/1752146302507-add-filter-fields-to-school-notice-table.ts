import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddFilterFieldsToSchoolNoticeTable1752146302507
  implements MigrationInterface
{
  name = 'AddFilterFieldsToSchoolNoticeTable1752146302507';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "school_notices" ADD "education" text NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_notices" ADD "degree" text NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_notices" ADD "specialities" text NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_notices" ADD "region" text NOT NULL DEFAULT 'seoul'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "school_notices" DROP COLUMN "region"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_notices" DROP COLUMN "specialities"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_notices" DROP COLUMN "degree"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_notices" DROP COLUMN "education"`,
    );
  }
}
