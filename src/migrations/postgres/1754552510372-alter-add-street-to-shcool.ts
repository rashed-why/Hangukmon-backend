import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterAddStreetToShcool1754552510372 implements MigrationInterface {
  name = 'AlterAddStreetToShcool1754552510372';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "schools" DROP COLUMN "countryCode"`);
    await queryRunner.query(
      `ALTER TABLE "schools" ADD "street" character varying`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "schools" DROP COLUMN "street"`);
    await queryRunner.query(
      `ALTER TABLE "schools" ADD "countryCode" character varying NOT NULL`,
    );
  }
}
