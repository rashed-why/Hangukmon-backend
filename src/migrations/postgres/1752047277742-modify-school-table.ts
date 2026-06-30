import { MigrationInterface, QueryRunner } from "typeorm";

export class ModifySchoolTable1752047277742 implements MigrationInterface {
    name = 'ModifySchoolTable1752047277742'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "schools" ADD "countryCode" character varying NOT NULL`);
        await queryRunner.query(`ALTER TABLE "schools" ADD "numberOfRecruits" integer`);
        await queryRunner.query(`ALTER TABLE "schools" ADD "numberOfApplicants" integer`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "schools" DROP COLUMN "numberOfApplicants"`);
        await queryRunner.query(`ALTER TABLE "schools" DROP COLUMN "numberOfRecruits"`);
        await queryRunner.query(`ALTER TABLE "schools" DROP COLUMN "countryCode"`);
    }

}
