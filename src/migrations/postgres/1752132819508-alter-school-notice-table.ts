import { MigrationInterface, QueryRunner } from "typeorm";

export class AlterSchoolNoticeTable1752132819508 implements MigrationInterface {
    name = 'AlterSchoolNoticeTable1752132819508'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "schools" DROP CONSTRAINT "FK_0dc2c553729170f664abc6992b1"`);
        await queryRunner.query(`ALTER TABLE "schools" DROP COLUMN "createdById"`);
        await queryRunner.query(`ALTER TABLE "school_notices" ADD "viewCount" integer NOT NULL DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "schools" ADD "createdBy" uuid`);
        await queryRunner.query(`ALTER TABLE "schools" ADD CONSTRAINT "FK_064066261e9f668bdf145f79dda" FOREIGN KEY ("createdBy") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "schools" DROP CONSTRAINT "FK_064066261e9f668bdf145f79dda"`);
        await queryRunner.query(`ALTER TABLE "schools" DROP COLUMN "createdBy"`);
        await queryRunner.query(`ALTER TABLE "school_notices" DROP COLUMN "viewCount"`);
        await queryRunner.query(`ALTER TABLE "schools" ADD "createdById" uuid`);
        await queryRunner.query(`ALTER TABLE "schools" ADD CONSTRAINT "FK_0dc2c553729170f664abc6992b1" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
