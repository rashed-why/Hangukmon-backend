import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateRecntlyViewed1753266068491 implements MigrationInterface {
  name = 'CreateRecntlyViewed1753266068491';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."recently_viewed_notices_noticetype_enum" AS ENUM('SCHOOL', 'CORPORATE')`,
    );
    await queryRunner.query(
      `CREATE TABLE "recently_viewed_notices" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "noticeId" uuid NOT NULL, "noticeType" "public"."recently_viewed_notices_noticetype_enum" NOT NULL, "scrap" boolean NOT NULL DEFAULT false, "viewedAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "userId" uuid, "schoolNoticeId" uuid, "corporateNoticeId" uuid, CONSTRAINT "UQ_325ac829bb8eb44461b3fe7f18d" UNIQUE ("userId", "noticeId", "noticeType"), CONSTRAINT "PK_689f799684680addb545cd8660d" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "recently_viewed_notices" ADD CONSTRAINT "FK_233d952c58f837c6b0d5c90427b" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "recently_viewed_notices" ADD CONSTRAINT "FK_e6e57abc905d48616f7147060d5" FOREIGN KEY ("schoolNoticeId") REFERENCES "school_notices"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "recently_viewed_notices" ADD CONSTRAINT "FK_ddb83f03deee678d22ea09f6b72" FOREIGN KEY ("corporateNoticeId") REFERENCES "job_notices"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "recently_viewed_notices" DROP CONSTRAINT "FK_ddb83f03deee678d22ea09f6b72"`,
    );
    await queryRunner.query(
      `ALTER TABLE "recently_viewed_notices" DROP CONSTRAINT "FK_e6e57abc905d48616f7147060d5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "recently_viewed_notices" DROP CONSTRAINT "FK_233d952c58f837c6b0d5c90427b"`,
    );
    await queryRunner.query(`DROP TABLE "recently_viewed_notices"`);
    await queryRunner.query(
      `DROP TYPE "public"."recently_viewed_notices_noticetype_enum"`,
    );
  }
}
