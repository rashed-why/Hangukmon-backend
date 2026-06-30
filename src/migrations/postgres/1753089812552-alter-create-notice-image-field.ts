import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterCreateNoticeImageField1753089812552
  implements MigrationInterface
{
  name = 'AlterCreateNoticeImageField1753089812552';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "school_notices" RENAME COLUMN "images" TO "image"`,
    );
    await queryRunner.query(`ALTER TABLE "school_notices" DROP COLUMN "image"`);
    await queryRunner.query(
      `ALTER TABLE "school_notices" ADD "image" character varying`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "school_notices" DROP COLUMN "image"`);
    await queryRunner.query(`ALTER TABLE "school_notices" ADD "image" text`);
    await queryRunner.query(
      `ALTER TABLE "school_notices" RENAME COLUMN "image" TO "images"`,
    );
  }
}
