import { MigrationInterface, QueryRunner } from "typeorm";

export class AlterGradautionEnumInResumeEducation1758537438079 implements MigrationInterface {
    name = 'AlterGradautionEnumInResumeEducation1758537438079'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TYPE "public"."resume_educations_degree_enum" RENAME TO "resume_educations_degree_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."resume_educations_degree_enum" AS ENUM('High_school', 'Associate_degree', 'Bachelor_degree', 'Master_degree', 'Doctorate', 'Doctorate_Master')`);
        await queryRunner.query(`ALTER TABLE "resume_educations" ALTER COLUMN "degree" TYPE "public"."resume_educations_degree_enum" USING "degree"::text::"public"."resume_educations_degree_enum"`);
        await queryRunner.query(`DROP TYPE "public"."resume_educations_degree_enum_old"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TYPE "public"."resume_educations_degree_enum" RENAME TO "resume_educations_degree_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."resume_educations_degree_enum" AS ENUM('High_school', 'Associate_degree', 'Bachelor_degree', 'Master_degree', 'Doctorate')`);
        await queryRunner.query(`ALTER TABLE "resume_educations" ALTER COLUMN "degree" TYPE "public"."resume_educations_degree_enum" USING "degree"::text::"public"."resume_educations_degree_enum"`);
        await queryRunner.query(`DROP TYPE "public"."resume_educations_degree_enum_old"`);
    }

}
