import { MigrationInterface, QueryRunner } from "typeorm";

export class ModifyResumeTable1751870603543 implements MigrationInterface {
    name = 'ModifyResumeTable1751870603543'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "resume_documents" DROP COLUMN "filesizeMb"`);
        await queryRunner.query(`ALTER TABLE "resume_educations" ALTER COLUMN "degree" DROP NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "resume_educations" ALTER COLUMN "degree" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "resume_documents" ADD "filesizeMb" integer NOT NULL`);
    }

}
