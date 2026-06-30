import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterCorporateCreationForSicCode1755002923889
  implements MigrationInterface
{
  name = 'AlterCorporateCreationForSicCode1755002923889';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "corporates" DROP COLUMN "sicCode"`);
    await queryRunner.query(
      `ALTER TABLE "corporates" DROP COLUMN "countryCode"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "corporates" ADD "countryCode" character varying NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "corporates" ADD "sicCode" character varying NOT NULL`,
    );
  }
}
