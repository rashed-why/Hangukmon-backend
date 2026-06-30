import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterCorporateWebsiteUrl1756446828663
  implements MigrationInterface
{
  name = 'AlterCorporateWebsiteUrl1756446828663';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "corporates" ALTER COLUMN "homepage" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "corporates" DROP COLUMN "numberOfEmployees"`,
    );
    await queryRunner.query(
      `ALTER TABLE "corporates" ADD "numberOfEmployees" character varying`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "corporates" DROP COLUMN "numberOfEmployees"`,
    );
    await queryRunner.query(
      `ALTER TABLE "corporates" ADD "numberOfEmployees" integer NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "corporates" ALTER COLUMN "homepage" SET NOT NULL`,
    );
  }
}
