import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterApplicationForJobAndSchoolNotice1753779936685
  implements MigrationInterface
{
  name = 'AlterApplicationForJobAndSchoolNotice1753779936685';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "school_application_documents" DROP CONSTRAINT "FK_15397f105fb3ccf10197a8abc6c"`,
    );
    await queryRunner.query(
      `CREATE TABLE "job_application_documents" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "documentType" character varying NOT NULL, "fileUrls" text, "reason" text, "confirmationResult" character varying, "uploadedAt" TIMESTAMP NOT NULL DEFAULT now(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "job_application_id" uuid, CONSTRAINT "PK_d168dca91acf651f0c7dc4de753" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."job_application_careers_employmenttype_enum" AS ENUM('contract', 'regular', 'dispatched')`,
    );
    await queryRunner.query(
      `CREATE TABLE "job_application_careers" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "isNewbie" boolean NOT NULL DEFAULT false, "isCurrentlyEmployed" boolean NOT NULL DEFAULT false, "employmentYearAndMonth" character varying(7), "retirementYearAndMonth" character varying(7), "companyName" character varying NOT NULL, "departmentAndPosition" character varying NOT NULL, "annualSalary" character varying NOT NULL, "employmentType" "public"."job_application_careers_employmenttype_enum" NOT NULL, "details" text NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "applicationId" uuid, CONSTRAINT "PK_743a34934a0cce9b15cf8bcc7ce" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."job_application_educations_graduationcategory_enum" AS ENUM('high school graduation', 'college graduation (2nd or 3rd year)', 'college graduation (4th year)', 'graduate graduation')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."job_application_educations_degree_enum" AS ENUM('Associate degree', 'Bachelor degree', 'Master degree', 'Doctorate')`,
    );
    await queryRunner.query(
      `CREATE TABLE "job_application_educations" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "isCurrent" boolean NOT NULL, "admissionYear" character varying(7) NOT NULL, "graduationYear" character varying(7) NOT NULL, "schoolName" character varying NOT NULL, "majorsAndDegrees" character varying NOT NULL, "graduationCategory" "public"."job_application_educations_graduationcategory_enum" NOT NULL, "degree" "public"."job_application_educations_degree_enum", "activityDetails" text NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "applicationId" uuid, CONSTRAINT "PK_6148cd6ea84efd19ccacf4e83cc" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "job_application_certifications" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "awardedActivities" character varying NOT NULL, "awardDetails" character varying NOT NULL, "awardedDate" TIMESTAMP NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "applicationId" uuid, CONSTRAINT "PK_af9dd2dba4b9be240c744366de3" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "job_application_languages" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "languageName" character varying NOT NULL, "proficiencyLevel" character varying NOT NULL, "testDetails" character varying NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "applicationId" uuid, CONSTRAINT "PK_6a98a72ee3ce3181e4ab0b8736f" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" ADD "email" character varying NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" ADD "yearOfBirth" integer NOT NULL`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."school_applications_studenttype_enum" AS ENUM('new_student', 'trf_student')`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" ADD "studentType" "public"."school_applications_studenttype_enum" NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" ADD "applicationForAdmission" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" ADD "selfIntroduction" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" ADD "academicConsentForm" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" ADD "highSchoolGraduationCert" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" ADD "highSchoolTranscript" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" ADD "certOfForeignNationalityMother" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" ADD "certOfForeignNationalityApplicant" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" ADD "certOfFamilyRelationship" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" ADD "copyOfAlienRegCard" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" ADD "topikOrEnglishTranscript" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" ADD "bankStatement" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" ADD "koreanLangCourseCertAtDomesticUni" text`,
    );
    await queryRunner.query(`ALTER TABLE "school_applications" ADD "etc" text`);
    await queryRunner.query(
      `ALTER TABLE "school_applications" ADD "additionalDocuments" jsonb`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_applications" ADD "gender" character varying NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_applications" ADD "yearOfBirth" integer NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_applications" ADD "email" character varying NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_applications" ADD "primaryOccupation" character varying NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_applications" ADD "secondaryOccupation" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_applications" ADD "jobsAndSkills" text NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_applications" ADD "desiredSalary" integer NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_application_documents" DROP COLUMN "documentType"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."school_application_documents_documenttype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_application_documents" ADD "documentType" character varying NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_application_documents" ADD CONSTRAINT "FK_15397f105fb3ccf10197a8abc6c" FOREIGN KEY ("school_application_id") REFERENCES "school_applications"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_application_documents" ADD CONSTRAINT "FK_7a499288075fa94c67400ff7644" FOREIGN KEY ("job_application_id") REFERENCES "job_applications"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_application_careers" ADD CONSTRAINT "FK_4a35ff75f7c9cd502fabc72b8ce" FOREIGN KEY ("applicationId") REFERENCES "job_applications"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_application_educations" ADD CONSTRAINT "FK_434bb828453305ab8a296911e56" FOREIGN KEY ("applicationId") REFERENCES "job_applications"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_application_certifications" ADD CONSTRAINT "FK_18119e5032e7d5fc0db5af8578f" FOREIGN KEY ("applicationId") REFERENCES "job_applications"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_application_languages" ADD CONSTRAINT "FK_9d7d1440c667a1b1e2378550702" FOREIGN KEY ("applicationId") REFERENCES "job_applications"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "job_application_languages" DROP CONSTRAINT "FK_9d7d1440c667a1b1e2378550702"`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_application_certifications" DROP CONSTRAINT "FK_18119e5032e7d5fc0db5af8578f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_application_educations" DROP CONSTRAINT "FK_434bb828453305ab8a296911e56"`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_application_careers" DROP CONSTRAINT "FK_4a35ff75f7c9cd502fabc72b8ce"`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_application_documents" DROP CONSTRAINT "FK_7a499288075fa94c67400ff7644"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_application_documents" DROP CONSTRAINT "FK_15397f105fb3ccf10197a8abc6c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_application_documents" DROP COLUMN "documentType"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."school_application_documents_documenttype_enum" AS ENUM('academic_verification_consent', 'alien_registration_copy', 'application_form', 'bank_statement', 'etc', 'family_relationship_certificate', 'foreign_nationality', 'foreign_nationality_copy', 'foreign_nationality_mother', 'high_school_certificate', 'high_school_transcript', 'korean_course_completion_certificate', 'language_score_report', 'personal_resume', 'portfolio', 'related_qualifications', 'self_introduction', 'university_certificate', 'university_transcript')`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_application_documents" ADD "documentType" "public"."school_application_documents_documenttype_enum" NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_applications" DROP COLUMN "desiredSalary"`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_applications" DROP COLUMN "jobsAndSkills"`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_applications" DROP COLUMN "secondaryOccupation"`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_applications" DROP COLUMN "primaryOccupation"`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_applications" DROP COLUMN "email"`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_applications" DROP COLUMN "yearOfBirth"`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_applications" DROP COLUMN "gender"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" DROP COLUMN "additionalDocuments"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" DROP COLUMN "etc"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" DROP COLUMN "koreanLangCourseCertAtDomesticUni"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" DROP COLUMN "bankStatement"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" DROP COLUMN "topikOrEnglishTranscript"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" DROP COLUMN "copyOfAlienRegCard"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" DROP COLUMN "certOfFamilyRelationship"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" DROP COLUMN "certOfForeignNationalityApplicant"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" DROP COLUMN "certOfForeignNationalityMother"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" DROP COLUMN "highSchoolTranscript"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" DROP COLUMN "highSchoolGraduationCert"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" DROP COLUMN "academicConsentForm"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" DROP COLUMN "selfIntroduction"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" DROP COLUMN "applicationForAdmission"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" DROP COLUMN "studentType"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."school_applications_studenttype_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" DROP COLUMN "yearOfBirth"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" DROP COLUMN "email"`,
    );
    await queryRunner.query(`DROP TABLE "job_application_languages"`);
    await queryRunner.query(`DROP TABLE "job_application_certifications"`);
    await queryRunner.query(`DROP TABLE "job_application_educations"`);
    await queryRunner.query(
      `DROP TYPE "public"."job_application_educations_degree_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."job_application_educations_graduationcategory_enum"`,
    );
    await queryRunner.query(`DROP TABLE "job_application_careers"`);
    await queryRunner.query(
      `DROP TYPE "public"."job_application_careers_employmenttype_enum"`,
    );
    await queryRunner.query(`DROP TABLE "job_application_documents"`);
    await queryRunner.query(
      `ALTER TABLE "school_application_documents" ADD CONSTRAINT "FK_15397f105fb3ccf10197a8abc6c" FOREIGN KEY ("school_application_id") REFERENCES "school_applications"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
  }
}
