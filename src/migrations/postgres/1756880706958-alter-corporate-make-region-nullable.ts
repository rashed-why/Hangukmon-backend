import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterCorporateMakeRegionNullable1756880706958
  implements MigrationInterface
{
  name = 'AlterCorporateMakeRegionNullable1756880706958';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "corporates" ALTER COLUMN "region" DROP NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "corporates" ALTER COLUMN "region" SET NOT NULL`,
    );
  }
}
