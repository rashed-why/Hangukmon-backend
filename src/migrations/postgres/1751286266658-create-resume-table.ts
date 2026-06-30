import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateResumeTable1751286266658 implements MigrationInterface {
    name = 'CreateResumeTable1751286266658'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."resume_educations_graduationcategory_enum" AS ENUM('high school graduation', 'college graduation (2nd or 3rd year)', 'college graduation (4th year)', 'graduate graduation')`);
        await queryRunner.query(`CREATE TYPE "public"."resume_educations_degree_enum" AS ENUM('Associate degree', 'Bachelor degree', 'Master degree', 'Doctorate')`);
        await queryRunner.query(`CREATE TABLE "resume_educations" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "isCurrent" boolean NOT NULL, "admissionYear" character varying(7) NOT NULL, "graduationYear" character varying(7) NOT NULL, "schoolName" character varying NOT NULL, "majorsAndDegrees" character varying NOT NULL, "graduationCategory" "public"."resume_educations_graduationcategory_enum" NOT NULL, "degree" "public"."resume_educations_degree_enum" NOT NULL, "activityDetails" text NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "resumeId" uuid, CONSTRAINT "PK_809f830b3743ccdad0145e4c209" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."resume_careers_employmenttype_enum" AS ENUM('contract', 'regular', 'dispatched')`);
        await queryRunner.query(`CREATE TABLE "resume_careers" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "isNewbie" boolean NOT NULL DEFAULT false, "isCurrentlyEmployed" boolean NOT NULL DEFAULT false, "employmentYearAndMonth" character varying(7), "retirementYearAndMonth" character varying(7), "companyName" character varying NOT NULL, "departmentAndPosition" character varying NOT NULL, "annualSalary" character varying NOT NULL, "employmentType" "public"."resume_careers_employmenttype_enum" NOT NULL, "details" text NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "resumeId" uuid, CONSTRAINT "PK_278d69787a52901eae5b85dafd0" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "resume_certifications" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "awardedActivities" character varying NOT NULL, "awardDetails" character varying NOT NULL, "awardedDate" TIMESTAMP NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "resumeId" uuid, CONSTRAINT "PK_0c64bec93605136fd3072076075" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "resume_languages" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "languageName" character varying NOT NULL, "proficiencyLevel" character varying NOT NULL, "testDetails" character varying NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "resumeId" uuid, CONSTRAINT "PK_952f068d312c8f22db31fbbbec1" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."resume_documents_purpose_enum" AS ENUM('new_student', 'trf_student', 'employment')`);
        await queryRunner.query(`CREATE TYPE "public"."resume_documents_documenttype_enum" AS ENUM('application_form', 'self_introduction', 'academic_verification_consent', 'high_school_certificate', 'high_school_transcript', 'university_certificate', 'university_transcript', 'personal_resume', 'portfolio', 'related_qualifications', 'foreign_nationality_copy', 'foreign_nationality', 'foreign_nationality_mother', 'family_relationship_certificate', 'alien_registration_copy', 'language_score_report', 'bank_statement', 'korean_course_completion_certificate', 'etc')`);
        await queryRunner.query(`CREATE TABLE "resume_documents" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "purpose" "public"."resume_documents_purpose_enum" NOT NULL, "documentType" "public"."resume_documents_documenttype_enum" NOT NULL, "fileUrl" character varying NOT NULL, "filetype" character varying NOT NULL, "filesizeMb" integer NOT NULL, "uploadedAt" TIMESTAMP NOT NULL DEFAULT now(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "resumeId" uuid, CONSTRAINT "PK_5de37e5dcfa59e56340510f333b" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "resumes" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" character varying NOT NULL, "gender" character varying NOT NULL, "yearOfBirth" integer NOT NULL, "email" character varying NOT NULL, "primaryOccupation" character varying NOT NULL, "secondaryOccupation" character varying, "jobsAndSkills" text NOT NULL, "selfIntroduction" text NOT NULL, "desiredSalary" integer NOT NULL, "jobSeekerScore" integer NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "userId" uuid, CONSTRAINT "PK_9c8677802096d6baece48429d2e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "resume_educations" ADD CONSTRAINT "FK_f3b2abcc8e812a7d514d8399db4" FOREIGN KEY ("resumeId") REFERENCES "resumes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "resume_careers" ADD CONSTRAINT "FK_bfadd4b7734408ab17bc6b9945f" FOREIGN KEY ("resumeId") REFERENCES "resumes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "resume_certifications" ADD CONSTRAINT "FK_e23febda836506090f89fbba323" FOREIGN KEY ("resumeId") REFERENCES "resumes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "resume_languages" ADD CONSTRAINT "FK_1f70e142cc3ec10fe008f71aaf3" FOREIGN KEY ("resumeId") REFERENCES "resumes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "resume_documents" ADD CONSTRAINT "FK_90e98e73dcee49b2bb344778148" FOREIGN KEY ("resumeId") REFERENCES "resumes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "resumes" ADD CONSTRAINT "FK_339097f7bb65e85c34f033df05b" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "resumes" DROP CONSTRAINT "FK_339097f7bb65e85c34f033df05b"`);
        await queryRunner.query(`ALTER TABLE "resume_documents" DROP CONSTRAINT "FK_90e98e73dcee49b2bb344778148"`);
        await queryRunner.query(`ALTER TABLE "resume_languages" DROP CONSTRAINT "FK_1f70e142cc3ec10fe008f71aaf3"`);
        await queryRunner.query(`ALTER TABLE "resume_certifications" DROP CONSTRAINT "FK_e23febda836506090f89fbba323"`);
        await queryRunner.query(`ALTER TABLE "resume_careers" DROP CONSTRAINT "FK_bfadd4b7734408ab17bc6b9945f"`);
        await queryRunner.query(`ALTER TABLE "resume_educations" DROP CONSTRAINT "FK_f3b2abcc8e812a7d514d8399db4"`);
        await queryRunner.query(`DROP TABLE "resumes"`);
        await queryRunner.query(`DROP TABLE "resume_documents"`);
        await queryRunner.query(`DROP TYPE "public"."resume_documents_documenttype_enum"`);
        await queryRunner.query(`DROP TYPE "public"."resume_documents_purpose_enum"`);
        await queryRunner.query(`DROP TABLE "resume_languages"`);
        await queryRunner.query(`DROP TABLE "resume_certifications"`);
        await queryRunner.query(`DROP TABLE "resume_careers"`);
        await queryRunner.query(`DROP TYPE "public"."resume_careers_employmenttype_enum"`);
        await queryRunner.query(`DROP TABLE "resume_educations"`);
        await queryRunner.query(`DROP TYPE "public"."resume_educations_degree_enum"`);
        await queryRunner.query(`DROP TYPE "public"."resume_educations_graduationcategory_enum"`);
    }

}
