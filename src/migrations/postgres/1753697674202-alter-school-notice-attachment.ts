import { MigrationInterface, QueryRunner } from "typeorm";

export class AlterSchoolNoticeAttachment1753697674202 implements MigrationInterface {
    name = 'AlterSchoolNoticeAttachment1753697674202'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "school_notices" ADD "additionalDocuments" jsonb`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "school_notices" DROP COLUMN "additionalDocuments"`);
    }

}
