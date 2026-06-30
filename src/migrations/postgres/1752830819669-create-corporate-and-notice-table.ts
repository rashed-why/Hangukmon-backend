import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateCorporateAndNoticeTable1752830819669
  implements MigrationInterface
{
  name = 'CreateCorporateAndNoticeTable1752830819669';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "job_notices" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" character varying(255) NOT NULL, "intro" text NOT NULL, "details" text NOT NULL, "requiredExperience" text, "requiredDocuments" text, "qualifications" text, "preferentialTreatments" text, "benefitsAndWelfare" text, "employmentSelection" text, "title_en" character varying(255), "intro_en" text, "requiredExperience_en" text, "details_en" text, "requiredDocuments_en" text, "qualifications_en" text, "preferentialTreatments_en" text, "benefitsAndWelfare_en" text, "employmentSelection_en" text, "title_vi" character varying(255), "intro_vi" text, "requiredExperience_vi" text, "details_vi" text, "requiredDocuments_vi" text, "qualifications_vi" text, "preferentialTreatments_vi" text, "benefitsAndWelfare_vi" text, "employmentSelection_vi" text, "region" character varying NOT NULL, "viewCount" integer NOT NULL DEFAULT '0', "deadline" date NOT NULL, "attachments" text, "attachments_en" text, "attachments_vi" text, "images" text, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "corporateId" uuid, "createdById" uuid, CONSTRAINT "PK_d9499ae5a7410552bc94930f607" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "corporates" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "name_en" character varying NOT NULL, "name_vi" character varying NOT NULL, "greetings" text NOT NULL, "greetings_en" text NOT NULL, "greetings_vi" text NOT NULL, "address" text NOT NULL, "address_en" text NOT NULL, "address_vi" text NOT NULL, "history" text NOT NULL, "history_en" text NOT NULL, "history_vi" text NOT NULL, "region" character varying NOT NULL, "sicCode" character varying NOT NULL, "countryCode" character varying NOT NULL, "phoneNumber" character varying NOT NULL, "homepage" character varying NOT NULL, "numberOfEmployees" integer NOT NULL, "representativeName" character varying NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "createdById" uuid, "images" text, CONSTRAINT "PK_75aa10068acb5710ee4ef57ea77" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(`ALTER TABLE "school_notices" ADD "images" text`);
    await queryRunner.query(
      `ALTER TABLE "job_notices" ADD CONSTRAINT "FK_a7ca1383862a6ffcab385ffeef9" FOREIGN KEY ("corporateId") REFERENCES "corporates"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_notices" ADD CONSTRAINT "FK_fef1dcf01d95b65f7b0ec1d0116" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "corporates" ADD CONSTRAINT "FK_680f12674ceb39c082b8e06fb89" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "corporates" DROP CONSTRAINT "FK_680f12674ceb39c082b8e06fb89"`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_notices" DROP CONSTRAINT "FK_fef1dcf01d95b65f7b0ec1d0116"`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_notices" DROP CONSTRAINT "FK_a7ca1383862a6ffcab385ffeef9"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_notices" DROP COLUMN "images"`,
    );
    await queryRunner.query(`DROP TABLE "corporates"`);
    await queryRunner.query(`DROP TABLE "job_notices"`);
  }
}
