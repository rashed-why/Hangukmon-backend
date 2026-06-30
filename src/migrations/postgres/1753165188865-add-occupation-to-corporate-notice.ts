import { MigrationInterface, QueryRunner } from "typeorm";

export class AddOccupationToCorporateNotice1753165188865 implements MigrationInterface {
    name = 'AddOccupationToCorporateNotice1753165188865'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "job_notices" ADD "occupation" text`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "job_notices" DROP COLUMN "occupation"`);
    }

}
