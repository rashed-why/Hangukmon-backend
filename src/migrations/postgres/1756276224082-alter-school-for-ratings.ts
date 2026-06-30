import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterSchoolForRatings1756276224082 implements MigrationInterface {
  name = 'AlterSchoolForRatings1756276224082';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "schools" DROP COLUMN "employmentRate"`,
    );
    await queryRunner.query(
      `ALTER TABLE "schools" ADD "employmentRate" character varying DEFAULT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "schools" DROP COLUMN "freshmanCompetitionRate"`,
    );
    await queryRunner.query(
      `ALTER TABLE "schools" ADD "freshmanCompetitionRate" character varying DEFAULT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "schools" DROP COLUMN "freshmanCompetitionRate"`,
    );
    await queryRunner.query(
      `ALTER TABLE "schools" ADD "freshmanCompetitionRate" double precision NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "schools" DROP COLUMN "employmentRate"`,
    );
    await queryRunner.query(
      `ALTER TABLE "schools" ADD "employmentRate" double precision NOT NULL`,
    );
  }
}
