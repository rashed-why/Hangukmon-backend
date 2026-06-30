import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterUserTable1754321173370 implements MigrationInterface {
  name = 'AlterUserTable1754321173370';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ADD "adminId" character varying(200)`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "UQ_dd44ce70ffde87b2f0e46b98963" UNIQUE ("adminId")`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."users_membershipstatus_enum" AS ENUM('normal', 'withdraw', 'suspend')`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD "membershipStatus" "public"."users_membershipstatus_enum" NOT NULL DEFAULT 'normal'`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_notices" ALTER COLUMN "deadlineEnd" SET DEFAULT CURRENT_DATE + INTERVAL '1 month'`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_notices" ALTER COLUMN "deadlineEnd" SET DEFAULT CURRENT_DATE + INTERVAL '1 month'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "school_notices" ALTER COLUMN "deadlineEnd" SET DEFAULT (CURRENT_DATE + '1 mon')`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_notices" ALTER COLUMN "deadlineEnd" SET DEFAULT (CURRENT_DATE + '1 mon')`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" DROP COLUMN "membershipStatus"`,
    );
    await queryRunner.query(`DROP TYPE "public"."users_membershipstatus_enum"`);
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "UQ_dd44ce70ffde87b2f0e46b98963"`,
    );
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "adminId"`);
  }
}
