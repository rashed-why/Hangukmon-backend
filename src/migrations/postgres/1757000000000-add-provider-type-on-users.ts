import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddProviderTypeOnUsers1757000000000
    implements MigrationInterface {
    name = 'AddProviderTypeOnUsers1757000000000';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `CREATE TYPE "public"."users_providerType_enum" AS ENUM('local', 'google')`,
        );
        await queryRunner.query(
            `ALTER TABLE "users" ADD "providerType" "public"."users_providerType_enum" NOT NULL DEFAULT 'local'`,
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE "users" DROP COLUMN "providerType"`,
        );
        await queryRunner.query(
            `DROP TYPE "public"."users_providerType_enum"`,
        );
    }
}


