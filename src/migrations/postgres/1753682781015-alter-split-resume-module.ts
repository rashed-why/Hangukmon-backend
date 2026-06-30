import { MigrationInterface, QueryRunner } from "typeorm";

export class AlterSplitResumeModule1753682781015 implements MigrationInterface {
    name = 'AlterSplitResumeModule1753682781015'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "resume_educations" DROP CONSTRAINT "FK_f3b2abcc8e812a7d514d8399db4"`);
        await queryRunner.query(`ALTER TABLE "resume_careers" DROP CONSTRAINT "FK_bfadd4b7734408ab17bc6b9945f"`);
        await queryRunner.query(`ALTER TABLE "resume_certifications" DROP CONSTRAINT "FK_e23febda836506090f89fbba323"`);
        await queryRunner.query(`ALTER TABLE "resume_languages" DROP CONSTRAINT "FK_1f70e142cc3ec10fe008f71aaf3"`);
        await queryRunner.query(`CREATE TYPE "public"."study_resumes_studenttype_enum" AS ENUM('new_student', 'trf_student')`);
        await queryRunner.query(`CREATE TABLE "study_resumes" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "email" character varying NOT NULL, "yearOfBirth" integer NOT NULL, "studentType" "public"."study_resumes_studenttype_enum" NOT NULL, "applicationForAdmission" text, "selfIntroduction" text, "academicConsentForm" text, "highSchoolGraduationCert" text, "highSchoolTranscript" text, "certOfForeignNationalityMother" text, "certOfForeignNationalityApplicant" text, "certOfFamilyRelationship" text, "copyOfAlienRegCard" text, "topikOrEnglishTranscript" text, "bankStatement" text, "koreanLangCourseCertAtDomesticUni" text, "etc" text, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "userId" uuid, CONSTRAINT "PK_6e81b1a6285d8175d0f000055fc" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "resumes" ADD "personalResume" text`);
        await queryRunner.query(`ALTER TABLE "resumes" ADD "portfolio" text`);
        await queryRunner.query(`ALTER TABLE "resumes" ADD "topikOrEnglishTranscript" text`);
        await queryRunner.query(`ALTER TABLE "resumes" ADD "relatedQualifications" text`);
        await queryRunner.query(`ALTER TABLE "resumes" ADD "koreanLangCourseCertAtDomesticUni" text`);
        await queryRunner.query(`ALTER TABLE "resumes" ADD "etc" text`);
        await queryRunner.query(`ALTER TABLE "resumes" ALTER COLUMN "selfIntroduction" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "resume_educations" ADD CONSTRAINT "FK_f3b2abcc8e812a7d514d8399db4" FOREIGN KEY ("resumeId") REFERENCES "resumes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "resume_careers" ADD CONSTRAINT "FK_bfadd4b7734408ab17bc6b9945f" FOREIGN KEY ("resumeId") REFERENCES "resumes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "resume_certifications" ADD CONSTRAINT "FK_e23febda836506090f89fbba323" FOREIGN KEY ("resumeId") REFERENCES "resumes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "resume_languages" ADD CONSTRAINT "FK_1f70e142cc3ec10fe008f71aaf3" FOREIGN KEY ("resumeId") REFERENCES "resumes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "study_resumes" ADD CONSTRAINT "FK_fd5ab8ba7669b542a6b28b68e0f" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "school_applications" ADD CONSTRAINT "FK_53364e9bb6baed7da7ec6b65161" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "school_applications" DROP CONSTRAINT "FK_53364e9bb6baed7da7ec6b65161"`);
        await queryRunner.query(`ALTER TABLE "study_resumes" DROP CONSTRAINT "FK_fd5ab8ba7669b542a6b28b68e0f"`);
        await queryRunner.query(`ALTER TABLE "resume_languages" DROP CONSTRAINT "FK_1f70e142cc3ec10fe008f71aaf3"`);
        await queryRunner.query(`ALTER TABLE "resume_certifications" DROP CONSTRAINT "FK_e23febda836506090f89fbba323"`);
        await queryRunner.query(`ALTER TABLE "resume_careers" DROP CONSTRAINT "FK_bfadd4b7734408ab17bc6b9945f"`);
        await queryRunner.query(`ALTER TABLE "resume_educations" DROP CONSTRAINT "FK_f3b2abcc8e812a7d514d8399db4"`);
        await queryRunner.query(`ALTER TABLE "resumes" ALTER COLUMN "selfIntroduction" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "resumes" DROP COLUMN "etc"`);
        await queryRunner.query(`ALTER TABLE "resumes" DROP COLUMN "koreanLangCourseCertAtDomesticUni"`);
        await queryRunner.query(`ALTER TABLE "resumes" DROP COLUMN "relatedQualifications"`);
        await queryRunner.query(`ALTER TABLE "resumes" DROP COLUMN "topikOrEnglishTranscript"`);
        await queryRunner.query(`ALTER TABLE "resumes" DROP COLUMN "portfolio"`);
        await queryRunner.query(`ALTER TABLE "resumes" DROP COLUMN "personalResume"`);
        await queryRunner.query(`DROP TABLE "study_resumes"`);
        await queryRunner.query(`DROP TYPE "public"."study_resumes_studenttype_enum"`);
        await queryRunner.query(`ALTER TABLE "resume_languages" ADD CONSTRAINT "FK_1f70e142cc3ec10fe008f71aaf3" FOREIGN KEY ("resumeId") REFERENCES "resumes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "resume_certifications" ADD CONSTRAINT "FK_e23febda836506090f89fbba323" FOREIGN KEY ("resumeId") REFERENCES "resumes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "resume_careers" ADD CONSTRAINT "FK_bfadd4b7734408ab17bc6b9945f" FOREIGN KEY ("resumeId") REFERENCES "resumes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "resume_educations" ADD CONSTRAINT "FK_f3b2abcc8e812a7d514d8399db4" FOREIGN KEY ("resumeId") REFERENCES "resumes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
