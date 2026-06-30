import { MigrationInterface, QueryRunner } from "typeorm";

export class AlterJobNoticeFieldForFilter1753105922684 implements MigrationInterface {
    name = 'AlterJobNoticeFieldForFilter1753105922684'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "job_notices" ADD "education" text`);
        await queryRunner.query(`ALTER TABLE "job_notices" ADD "personalHistory" text`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "job_notices" DROP COLUMN "personalHistory"`);
        await queryRunner.query(`ALTER TABLE "job_notices" DROP COLUMN "education"`);
    }

}
