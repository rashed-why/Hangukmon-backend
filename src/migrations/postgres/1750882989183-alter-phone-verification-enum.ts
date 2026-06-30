import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterPhoneVerificationEnum1750882989183
  implements MigrationInterface
{
  name = 'AlterPhoneVerificationEnum1750882989183';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TYPE "public"."phone_verifications_purpose_enum" RENAME TO "phone_verifications_purpose_enum_old"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."phone_verifications_purpose_enum" AS ENUM('password_reset', 'account_activation', 'find_account')`,
    );
    await queryRunner.query(
      `ALTER TABLE "phone_verifications" ALTER COLUMN "purpose" TYPE "public"."phone_verifications_purpose_enum" USING "purpose"::"text"::"public"."phone_verifications_purpose_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."phone_verifications_purpose_enum_old"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."phone_verifications_purpose_enum_old" AS ENUM('password_reset', 'account_activation')`,
    );
    await queryRunner.query(
      `ALTER TABLE "phone_verifications" ALTER COLUMN "purpose" TYPE "public"."phone_verifications_purpose_enum_old" USING "purpose"::"text"::"public"."phone_verifications_purpose_enum_old"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."phone_verifications_purpose_enum"`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."phone_verifications_purpose_enum_old" RENAME TO "phone_verifications_purpose_enum"`,
    );
  }
}
