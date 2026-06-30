import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateSchoolNoticeTable1752059712177
  implements MigrationInterface
{
  name = 'CreateSchoolNoticeTable1752059712177';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "school_notices" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" character varying(255) NOT NULL, "details" text NOT NULL, "requiredDocuments" text, "qualifications" text, "preferentialTreatments" text, "benefitsAndWelfare" text, "studyAbroadSelection" text, "title_en" character varying(255), "details_en" text, "requiredDocuments_en" text, "qualifications_en" text, "preferentialTreatments_en" text, "benefitsAndWelfare_en" text, "studyAbroadSelection_en" text, "title_vi" character varying(255), "details_vi" text, "requiredDocuments_vi" text, "qualifications_vi" text, "preferentialTreatments_vi" text, "benefitsAndWelfare_vi" text, "studyAbroadSelection_vi" text, "deadline" date NOT NULL, "attachments" text, "attachments_en" text, "attachments_vi" text, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "schoolId" uuid, CONSTRAINT "PK_837b6d79470587f2b1f8592149e" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "schools" ADD "name_en" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "schools" ADD CONSTRAINT "UQ_10bed6a45f0b7002b8f1b6d3727" UNIQUE ("name_en")`,
    );
    await queryRunner.query(
      `ALTER TABLE "schools" ADD "name_vi" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "schools" ADD CONSTRAINT "UQ_efef96dca84215ff53c6ad6050e" UNIQUE ("name_vi")`,
    );
    await queryRunner.query(`ALTER TABLE "schools" ADD "introduction_en" text`);
    await queryRunner.query(`ALTER TABLE "schools" ADD "introduction_vi" text`);
    await queryRunner.query(
      `ALTER TABLE "schools" ADD "popularDepartments_en" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "schools" ADD "popularDepartments_vi" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "schools" ADD "characteristics_en" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "schools" ADD "characteristics_vi" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_notices" ADD CONSTRAINT "FK_d59558f35d1c8da0bc137bc80e1" FOREIGN KEY ("schoolId") REFERENCES "schools"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "school_notices" DROP CONSTRAINT "FK_d59558f35d1c8da0bc137bc80e1"`,
    );
    await queryRunner.query(
      `ALTER TABLE "schools" DROP COLUMN "characteristics_vi"`,
    );
    await queryRunner.query(
      `ALTER TABLE "schools" DROP COLUMN "characteristics_en"`,
    );
    await queryRunner.query(
      `ALTER TABLE "schools" DROP COLUMN "popularDepartments_vi"`,
    );
    await queryRunner.query(
      `ALTER TABLE "schools" DROP COLUMN "popularDepartments_en"`,
    );
    await queryRunner.query(
      `ALTER TABLE "schools" DROP COLUMN "introduction_vi"`,
    );
    await queryRunner.query(
      `ALTER TABLE "schools" DROP COLUMN "introduction_en"`,
    );
    await queryRunner.query(
      `ALTER TABLE "schools" DROP CONSTRAINT "UQ_efef96dca84215ff53c6ad6050e"`,
    );
    await queryRunner.query(`ALTER TABLE "schools" DROP COLUMN "name_vi"`);
    await queryRunner.query(
      `ALTER TABLE "schools" DROP CONSTRAINT "UQ_10bed6a45f0b7002b8f1b6d3727"`,
    );
    await queryRunner.query(`ALTER TABLE "schools" DROP COLUMN "name_en"`);
    await queryRunner.query(`DROP TABLE "school_notices"`);
  }
}
