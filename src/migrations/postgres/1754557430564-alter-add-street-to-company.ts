import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterAddStreetToCompany1754557430564
  implements MigrationInterface
{
  name = 'AlterAddStreetToCompany1754557430564';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "corporates" DROP CONSTRAINT "FK_680f12674ceb39c082b8e06fb89"`,
    );
    await queryRunner.query(
      `ALTER TABLE "corporates" DROP COLUMN "createdById"`,
    );
    await queryRunner.query(
      `ALTER TABLE "corporates" ADD "street" character varying`,
    );
    await queryRunner.query(`ALTER TABLE "corporates" ADD "createdBy" uuid`);
    await queryRunner.query(
      `ALTER TABLE "corporates" ADD CONSTRAINT "FK_56cbf566dfbba1fcaabc9631481" FOREIGN KEY ("createdBy") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "corporates" DROP CONSTRAINT "FK_56cbf566dfbba1fcaabc9631481"`,
    );
    await queryRunner.query(`ALTER TABLE "corporates" DROP COLUMN "createdBy"`);
    await queryRunner.query(`ALTER TABLE "corporates" DROP COLUMN "street"`);
    await queryRunner.query(`ALTER TABLE "corporates" ADD "createdById" uuid`);
    await queryRunner.query(
      `ALTER TABLE "corporates" ADD CONSTRAINT "FK_680f12674ceb39c082b8e06fb89" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }
}
