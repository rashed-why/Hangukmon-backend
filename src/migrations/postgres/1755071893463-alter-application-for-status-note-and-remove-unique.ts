import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterApplicationForStatusNoteAndRemoveUnique1755071893463
  implements MigrationInterface
{
  name = 'AlterApplicationForStatusNoteAndRemoveUnique1755071893463';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "job_applications" DROP CONSTRAINT "UQ_31077c9047dd961f1a868a0958e"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" DROP CONSTRAINT "UQ_4efdc7314b3874e54ef148af7e7"`,
    );
    await queryRunner.query(`ALTER TABLE "job_applications" ADD "note" text`);
    await queryRunner.query(
      `ALTER TABLE "school_applications" ADD "note" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_application_documents" DROP COLUMN "confirmationResult"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."job_application_documents_confirmationresult_enum" AS ENUM('re_register', 'confirmed', 'await_review')`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_application_documents" ADD "confirmationResult" "public"."job_application_documents_confirmationresult_enum" NOT NULL DEFAULT 'await_review'`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_application_documents" DROP COLUMN "confirmationResult"`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."school_application_documents_confirmationresult_enum" AS ENUM('re_register', 'confirmed', 'await_review')`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_application_documents" ADD "confirmationResult" "public"."school_application_documents_confirmationresult_enum" NOT NULL DEFAULT 'await_review'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "school_application_documents" DROP COLUMN "confirmationResult"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."school_application_documents_confirmationresult_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_application_documents" ADD "confirmationResult" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_application_documents" DROP COLUMN "confirmationResult"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."job_application_documents_confirmationresult_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_application_documents" ADD "confirmationResult" character varying`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" DROP COLUMN "note"`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_applications" DROP COLUMN "note"`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" ADD CONSTRAINT "UQ_4efdc7314b3874e54ef148af7e7" UNIQUE ("user_id", "notice_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_applications" ADD CONSTRAINT "UQ_31077c9047dd961f1a868a0958e" UNIQUE ("user_id", "notice_id")`,
    );
  }
}
