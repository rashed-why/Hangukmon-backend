import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterSchoolAndCorporateAddSubscriberId1754897931562
  implements MigrationInterface
{
  name = 'AlterSchoolAndCorporateAddSubscriberId1754897931562';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "school_notices" ADD "createdById" uuid`,
    );
    await queryRunner.query(`ALTER TABLE "schools" ADD "subscriberId" uuid`);
    await queryRunner.query(`ALTER TABLE "corporates" ADD "subscriberId" uuid`);
    await queryRunner.query(
      `ALTER TABLE "school_notices" ADD CONSTRAINT "FK_24fca4b7f6e80100e49923aec99" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "schools" ADD CONSTRAINT "FK_ba138d56b93c16bd80934c33e06" FOREIGN KEY ("subscriberId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "corporates" ADD CONSTRAINT "FK_f766352a796f80b6bd7ca90b433" FOREIGN KEY ("subscriberId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "corporates" DROP CONSTRAINT "FK_f766352a796f80b6bd7ca90b433"`,
    );
    await queryRunner.query(
      `ALTER TABLE "schools" DROP CONSTRAINT "FK_ba138d56b93c16bd80934c33e06"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_notices" DROP CONSTRAINT "FK_24fca4b7f6e80100e49923aec99"`,
    );
    await queryRunner.query(
      `ALTER TABLE "corporates" DROP COLUMN "subscriberId"`,
    );
    await queryRunner.query(`ALTER TABLE "schools" DROP COLUMN "subscriberId"`);
    await queryRunner.query(
      `ALTER TABLE "school_notices" DROP COLUMN "createdById"`,
    );
  }
}
