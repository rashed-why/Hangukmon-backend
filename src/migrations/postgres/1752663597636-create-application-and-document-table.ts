import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateApplicationAndDocumentTable1752663597636
  implements MigrationInterface
{
  name = 'CreateApplicationAndDocumentTable1752663597636';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."school_application_documents_documenttype_enum" AS ENUM('application_form', 'self_introduction', 'academic_verification_consent', 'high_school_certificate', 'high_school_transcript', 'university_certificate', 'university_transcript', 'personal_resume', 'portfolio', 'related_qualifications', 'foreign_nationality_copy', 'foreign_nationality', 'foreign_nationality_mother', 'family_relationship_certificate', 'alien_registration_copy', 'language_score_report', 'bank_statement', 'korean_course_completion_certificate', 'etc')`,
    );
    await queryRunner.query(
      `CREATE TABLE "school_application_documents" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "documentType" "public"."school_application_documents_documenttype_enum" NOT NULL, "fileUrls" text, "reason" text, "confirmationResult" character varying, "uploadedAt" TIMESTAMP NOT NULL DEFAULT now(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "school_application_id" uuid, CONSTRAINT "PK_592142aa992e003beadf1409e9e" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."school_applications_status_enum" AS ENUM('application completed', 'document supplementation', 'paper work passed', 'final pass', 'failed')`,
    );
    await queryRunner.query(
      `CREATE TABLE "school_applications" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "status" "public"."school_applications_status_enum" NOT NULL DEFAULT 'application completed', "decisionDate" TIMESTAMP, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "user_id" uuid, "school_id" uuid, CONSTRAINT "UQ_62114b55d80e05c3bbe7e0ac1fa" UNIQUE ("user_id", "school_id"), CONSTRAINT "PK_139f5cbd6600eaa1f9491124bf6" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_application_documents" ADD CONSTRAINT "FK_18b5803834a2371307074389102" FOREIGN KEY ("school_application_id") REFERENCES "school_applications"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" ADD CONSTRAINT "FK_53364e9bb6baed7da7ec6b65161" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" ADD CONSTRAINT "FK_53498244bcc0d19e44a0fe30f80" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "school_applications" DROP CONSTRAINT "FK_53498244bcc0d19e44a0fe30f80"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" DROP CONSTRAINT "FK_53364e9bb6baed7da7ec6b65161"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_application_documents" DROP CONSTRAINT "FK_18b5803834a2371307074389102"`,
    );
    await queryRunner.query(`DROP TABLE "school_applications"`);
    await queryRunner.query(
      `DROP TYPE "public"."school_applications_status_enum"`,
    );
    await queryRunner.query(`DROP TABLE "school_application_documents"`);
    await queryRunner.query(
      `DROP TYPE "public"."school_application_documents_documenttype_enum"`,
    );
  }
}
