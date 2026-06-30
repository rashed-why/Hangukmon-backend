import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterScrapNoticeTable1753177184340 implements MigrationInterface {
  name = 'AlterScrapNoticeTable1753177184340';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "scrap_notices" DROP CONSTRAINT "FK_05121223baf13d1afa5a76f6aef"`,
    );
    await queryRunner.query(
      `ALTER TABLE "scrap_notices" DROP CONSTRAINT "UQ_b32c10bc390e6e57368f5405ec3"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."scrap_notices_noticetype_enum" AS ENUM('SCHOOL', 'CORPORATE')`,
    );
    await queryRunner.query(
      `ALTER TABLE "scrap_notices" ADD "noticeType" "public"."scrap_notices_noticetype_enum" NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "scrap_notices" ADD "schoolNoticeId" uuid`,
    );
    await queryRunner.query(
      `ALTER TABLE "scrap_notices" ADD "corporateNoticeId" uuid`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_notices" ALTER COLUMN "occupation" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "scrap_notices" ALTER COLUMN "noticeId" SET NOT NULL`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_175ff255c58f959649462dafe1" ON "scrap_notices" ("userId", "noticeId", "noticeType") `,
    );
    await queryRunner.query(
      `ALTER TABLE "scrap_notices" ADD CONSTRAINT "FK_ac459c5e9b17fe3fbb1cad57bc9" FOREIGN KEY ("schoolNoticeId") REFERENCES "school_notices"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "scrap_notices" ADD CONSTRAINT "FK_e811bcc5c2a727c5c431e5343d4" FOREIGN KEY ("corporateNoticeId") REFERENCES "job_notices"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "scrap_notices" DROP CONSTRAINT "FK_e811bcc5c2a727c5c431e5343d4"`,
    );
    await queryRunner.query(
      `ALTER TABLE "scrap_notices" DROP CONSTRAINT "FK_ac459c5e9b17fe3fbb1cad57bc9"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_175ff255c58f959649462dafe1"`,
    );
    await queryRunner.query(
      `ALTER TABLE "scrap_notices" ALTER COLUMN "noticeId" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_notices" ALTER COLUMN "occupation" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "scrap_notices" DROP COLUMN "corporateNoticeId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "scrap_notices" DROP COLUMN "schoolNoticeId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "scrap_notices" DROP COLUMN "noticeType"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."scrap_notices_noticetype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "scrap_notices" ADD CONSTRAINT "UQ_b32c10bc390e6e57368f5405ec3" UNIQUE ("userId", "noticeId")`,
    );
    await queryRunner.query(
      `ALTER TABLE "scrap_notices" ADD CONSTRAINT "FK_05121223baf13d1afa5a76f6aef" FOREIGN KEY ("noticeId") REFERENCES "school_notices"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }
}
