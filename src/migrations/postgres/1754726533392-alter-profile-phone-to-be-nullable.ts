import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterProfilePhoneToBeNullable1754726533392
  implements MigrationInterface
{
  name = 'AlterProfilePhoneToBeNullable1754726533392';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "user_profiles" ALTER COLUMN "phone" DROP NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "user_profiles" ALTER COLUMN "phone" SET NOT NULL`,
    );
  }
}
