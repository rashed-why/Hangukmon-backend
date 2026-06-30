import { MigrationInterface, QueryRunner } from "typeorm";

export class AlterCreateCorporateNoticeImageField1753100416906 implements MigrationInterface {
    name = 'AlterCreateCorporateNoticeImageField1753100416906'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "job_notices" RENAME COLUMN "images" TO "image"`);
        await queryRunner.query(`ALTER TABLE "job_notices" DROP COLUMN "image"`);
        await queryRunner.query(`ALTER TABLE "job_notices" ADD "image" character varying`);
        await queryRunner.query(`ALTER TABLE "schools" DROP CONSTRAINT "UQ_32fbaf4feccea51ef7aeefa62bb"`);
        await queryRunner.query(`ALTER TABLE "schools" DROP CONSTRAINT "UQ_10bed6a45f0b7002b8f1b6d3727"`);
        await queryRunner.query(`ALTER TABLE "schools" DROP CONSTRAINT "UQ_efef96dca84215ff53c6ad6050e"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "schools" ADD CONSTRAINT "UQ_efef96dca84215ff53c6ad6050e" UNIQUE ("name_vi")`);
        await queryRunner.query(`ALTER TABLE "schools" ADD CONSTRAINT "UQ_10bed6a45f0b7002b8f1b6d3727" UNIQUE ("name_en")`);
        await queryRunner.query(`ALTER TABLE "schools" ADD CONSTRAINT "UQ_32fbaf4feccea51ef7aeefa62bb" UNIQUE ("name")`);
        await queryRunner.query(`ALTER TABLE "job_notices" DROP COLUMN "image"`);
        await queryRunner.query(`ALTER TABLE "job_notices" ADD "image" text`);
        await queryRunner.query(`ALTER TABLE "job_notices" RENAME COLUMN "image" TO "images"`);
    }

}
