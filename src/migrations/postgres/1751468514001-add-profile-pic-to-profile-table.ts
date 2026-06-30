import { MigrationInterface, QueryRunner } from "typeorm";

export class AddProfilePicToProfileTable1751468514001 implements MigrationInterface {
    name = 'AddProfilePicToProfileTable1751468514001'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_profiles" ADD "profile_image" character varying(255)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_profiles" DROP COLUMN "profile_image"`);
    }

}
