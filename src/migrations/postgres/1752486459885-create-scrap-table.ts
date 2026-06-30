import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateScrapTable1752486459885 implements MigrationInterface {
  name = 'CreateScrapTable1752486459885';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "scrap_notices" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "userId" uuid, "noticeId" uuid, CONSTRAINT "UQ_b32c10bc390e6e57368f5405ec3" UNIQUE ("userId", "noticeId"), CONSTRAINT "PK_4d45e361800cf1285b570b6caab" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "scrap_schools" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "userId" uuid, "schoolId" uuid, CONSTRAINT "UQ_c51c15012cfb3eebd2d769d0783" UNIQUE ("userId", "schoolId"), CONSTRAINT "PK_b10f7aabd3247883ca2aad5d091" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "scrap_notices" ADD CONSTRAINT "FK_9dec9ee032d6a80af86b5c4ebd1" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "scrap_notices" ADD CONSTRAINT "FK_05121223baf13d1afa5a76f6aef" FOREIGN KEY ("noticeId") REFERENCES "school_notices"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "scrap_schools" ADD CONSTRAINT "FK_9ce0348ec5248d834ac8cb8ea1e" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "scrap_schools" ADD CONSTRAINT "FK_3142478249f74179523a7f3afc7" FOREIGN KEY ("schoolId") REFERENCES "schools"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "scrap_schools" DROP CONSTRAINT "FK_3142478249f74179523a7f3afc7"`,
    );
    await queryRunner.query(
      `ALTER TABLE "scrap_schools" DROP CONSTRAINT "FK_9ce0348ec5248d834ac8cb8ea1e"`,
    );
    await queryRunner.query(
      `ALTER TABLE "scrap_notices" DROP CONSTRAINT "FK_05121223baf13d1afa5a76f6aef"`,
    );
    await queryRunner.query(
      `ALTER TABLE "scrap_notices" DROP CONSTRAINT "FK_9dec9ee032d6a80af86b5c4ebd1"`,
    );
    await queryRunner.query(`DROP TABLE "scrap_schools"`);
    await queryRunner.query(`DROP TABLE "scrap_notices"`);
  }
}
