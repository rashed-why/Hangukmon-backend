import { MigrationInterface, QueryRunner } from "typeorm";

export class AlterSchoolApplicationEntity1753795592733 implements MigrationInterface {
    name = 'AlterSchoolApplicationEntity1753795592733'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "school_applications" DROP COLUMN "additionalDocuments"`);
        await queryRunner.query(`ALTER TABLE "school_applications" DROP COLUMN "applicationForAdmission"`);
        await queryRunner.query(`ALTER TABLE "school_applications" DROP COLUMN "selfIntroduction"`);
        await queryRunner.query(`ALTER TABLE "school_applications" DROP COLUMN "academicConsentForm"`);
        await queryRunner.query(`ALTER TABLE "school_applications" DROP COLUMN "highSchoolGraduationCert"`);
        await queryRunner.query(`ALTER TABLE "school_applications" DROP COLUMN "highSchoolTranscript"`);
        await queryRunner.query(`ALTER TABLE "school_applications" DROP COLUMN "certOfForeignNationalityMother"`);
        await queryRunner.query(`ALTER TABLE "school_applications" DROP COLUMN "certOfForeignNationalityApplicant"`);
        await queryRunner.query(`ALTER TABLE "school_applications" DROP COLUMN "certOfFamilyRelationship"`);
        await queryRunner.query(`ALTER TABLE "school_applications" DROP COLUMN "copyOfAlienRegCard"`);
        await queryRunner.query(`ALTER TABLE "school_applications" DROP COLUMN "topikOrEnglishTranscript"`);
        await queryRunner.query(`ALTER TABLE "school_applications" DROP COLUMN "bankStatement"`);
        await queryRunner.query(`ALTER TABLE "school_applications" DROP COLUMN "koreanLangCourseCertAtDomesticUni"`);
        await queryRunner.query(`ALTER TABLE "school_applications" DROP COLUMN "etc"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "school_applications" ADD "etc" text`);
        await queryRunner.query(`ALTER TABLE "school_applications" ADD "koreanLangCourseCertAtDomesticUni" text`);
        await queryRunner.query(`ALTER TABLE "school_applications" ADD "bankStatement" text`);
        await queryRunner.query(`ALTER TABLE "school_applications" ADD "topikOrEnglishTranscript" text`);
        await queryRunner.query(`ALTER TABLE "school_applications" ADD "copyOfAlienRegCard" text`);
        await queryRunner.query(`ALTER TABLE "school_applications" ADD "certOfFamilyRelationship" text`);
        await queryRunner.query(`ALTER TABLE "school_applications" ADD "certOfForeignNationalityApplicant" text`);
        await queryRunner.query(`ALTER TABLE "school_applications" ADD "certOfForeignNationalityMother" text`);
        await queryRunner.query(`ALTER TABLE "school_applications" ADD "highSchoolTranscript" text`);
        await queryRunner.query(`ALTER TABLE "school_applications" ADD "highSchoolGraduationCert" text`);
        await queryRunner.query(`ALTER TABLE "school_applications" ADD "academicConsentForm" text`);
        await queryRunner.query(`ALTER TABLE "school_applications" ADD "selfIntroduction" text`);
        await queryRunner.query(`ALTER TABLE "school_applications" ADD "applicationForAdmission" text`);
        await queryRunner.query(`ALTER TABLE "school_applications" ADD "additionalDocuments" jsonb`);
    }

}
