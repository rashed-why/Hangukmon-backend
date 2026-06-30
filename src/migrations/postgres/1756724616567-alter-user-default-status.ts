import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterUserDefaultStatus1756724616567 implements MigrationInterface {
  name = 'AlterUserDefaultStatus1756724616567';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TYPE "public"."users_membershipstatus_enum" RENAME TO "users_membershipstatus_enum_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."users_membershipstatus_enum" AS ENUM('normal', 'withdraw', 'suspend', 'pending')`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "membershipStatus" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "membershipStatus" TYPE "public"."users_membershipstatus_enum" USING "membershipStatus"::"text"::"public"."users_membershipstatus_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "membershipStatus" SET DEFAULT 'pending'`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."users_membershipstatus_enum_old"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."users_membershipstatus_enum_old" AS ENUM('normal', 'withdraw', 'suspend')`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "membershipStatus" DROP DEFAULT`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "membershipStatus" TYPE "public"."users_membershipstatus_enum_old" USING "membershipStatus"::"text"::"public"."users_membershipstatus_enum_old"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "membershipStatus" SET DEFAULT 'normal'`,
    );
    await queryRunner.query(`DROP TYPE "public"."users_membershipstatus_enum"`);
    await queryRunner.query(
      `ALTER TYPE "public"."users_membershipstatus_enum_old" RENAME TO "users_membershipstatus_enum"`,
    );
  }
}
