import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterUserAddPrivacyFields1755091151697
  implements MigrationInterface
{
  name = 'AlterUserAddPrivacyFields1755091151697';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ADD "agreeToAllTerms" boolean NOT NULL DEFAULT true`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD "agreeToMarketing" boolean NOT NULL DEFAULT true`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD "agreeToPersonalInfoUse" boolean NOT NULL DEFAULT true`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" DROP COLUMN "agreeToPersonalInfoUse"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" DROP COLUMN "agreeToMarketing"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" DROP COLUMN "agreeToAllTerms"`,
    );
  }
}
