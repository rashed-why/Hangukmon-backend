import { MigrationInterface, QueryRunner } from "typeorm";

export class AlterAddRequirementToScholAndCorporate1753867739982 implements MigrationInterface {
    name = 'AlterAddRequirementToScholAndCorporate1753867739982'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "corporates" ADD "corporate_requirement" character varying`);
        await queryRunner.query(`ALTER TABLE "corporates" ADD "corporate_requirement_en" character varying`);
        await queryRunner.query(`ALTER TABLE "corporates" ADD "corporate_requirement_vi" character varying`);
        await queryRunner.query(`ALTER TABLE "schools" ADD "school_requirement" character varying`);
        await queryRunner.query(`ALTER TABLE "schools" ADD "school_requirement_en" character varying`);
        await queryRunner.query(`ALTER TABLE "schools" ADD "school_requirement_vi" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "schools" DROP COLUMN "school_requirement_vi"`);
        await queryRunner.query(`ALTER TABLE "schools" DROP COLUMN "school_requirement_en"`);
        await queryRunner.query(`ALTER TABLE "schools" DROP COLUMN "school_requirement"`);
        await queryRunner.query(`ALTER TABLE "corporates" DROP COLUMN "corporate_requirement_vi"`);
        await queryRunner.query(`ALTER TABLE "corporates" DROP COLUMN "corporate_requirement_en"`);
        await queryRunner.query(`ALTER TABLE "corporates" DROP COLUMN "corporate_requirement"`);
    }

}
