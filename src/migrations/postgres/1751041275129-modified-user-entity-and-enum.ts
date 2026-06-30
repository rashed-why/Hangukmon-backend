import { MigrationInterface, QueryRunner } from "typeorm";

export class ModifiedUserEntityAndEnum1751041275129 implements MigrationInterface {
    name = 'ModifiedUserEntityAndEnum1751041275129'

    public async up(queryRunner: QueryRunner): Promise<void> {
     await queryRunner.query(`ALTER TABLE "users" ADD "deletedAt" TIMESTAMP`);
        await queryRunner.query(`ALTER TYPE "public"."phone_verifications_purpose_enum" RENAME TO "phone_verifications_purpose_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."phone_verifications_purpose_enum" AS ENUM('password_reset', 'account_activation', 'find_account', 'account_update')`);
        await queryRunner.query(`ALTER TABLE "phone_verifications" ALTER COLUMN "purpose" TYPE "public"."phone_verifications_purpose_enum" USING "purpose"::"text"::"public"."phone_verifications_purpose_enum"`);
        await queryRunner.query(`DROP TYPE "public"."phone_verifications_purpose_enum_old"`);
        await queryRunner.query(`ALTER TABLE "user_profiles" ALTER COLUMN "country_code" SET DEFAULT '82'`);
        await queryRunner.query(`ALTER TABLE "user_profiles" ALTER COLUMN "language_code" SET DEFAULT 'KR'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_profiles" ALTER COLUMN "language_code" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "user_profiles" ALTER COLUMN "country_code" DROP DEFAULT`);
        await queryRunner.query(`CREATE TYPE "public"."phone_verifications_purpose_enum_old" AS ENUM('password_reset', 'account_activation', 'find_account')`);
        await queryRunner.query(`ALTER TABLE "phone_verifications" ALTER COLUMN "purpose" TYPE "public"."phone_verifications_purpose_enum_old" USING "purpose"::"text"::"public"."phone_verifications_purpose_enum_old"`);
        await queryRunner.query(`DROP TYPE "public"."phone_verifications_purpose_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."phone_verifications_purpose_enum_old" RENAME TO "phone_verifications_purpose_enum"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "deletedAt"`);
    }

}
