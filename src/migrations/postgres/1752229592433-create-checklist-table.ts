import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateChecklistTable1752229592433 implements MigrationInterface {
  name = 'CreateChecklistTable1752229592433';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "corporate_checklists" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "determining_areas_and_seeking_information" integer NOT NULL DEFAULT '0', "apply_for_public_notice_and_pass" integer NOT NULL DEFAULT '0', "check_and_apply_for_suitable_visa" integer NOT NULL DEFAULT '0', "entry_into_korea" integer NOT NULL DEFAULT '0', "corporate_life" integer NOT NULL DEFAULT '0', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "userId" uuid, CONSTRAINT "REL_7a010a6d18ac8a7d6e8bb63ff4" UNIQUE ("userId"), CONSTRAINT "PK_084e4a4dc2af09fa3e863c05505" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "study_abroad_checklists" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "preparing_to_study_abroad_and_finding_information" integer NOT NULL DEFAULT '0', "admission_application_and_acceptance" integer NOT NULL DEFAULT '0', "visa_application_and_issuance" integer NOT NULL DEFAULT '0', "entry_into_korea" integer NOT NULL DEFAULT '0', "school_life" integer NOT NULL DEFAULT '0', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "userId" uuid, CONSTRAINT "REL_8229da84b9ac1c72a4368c0cb6" UNIQUE ("userId"), CONSTRAINT "PK_100f58e18e379ee63043bcaeede" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "corporate_checklists" ADD CONSTRAINT "FK_7a010a6d18ac8a7d6e8bb63ff47" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "study_abroad_checklists" ADD CONSTRAINT "FK_8229da84b9ac1c72a4368c0cb6f" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "study_abroad_checklists" DROP CONSTRAINT "FK_8229da84b9ac1c72a4368c0cb6f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "corporate_checklists" DROP CONSTRAINT "FK_7a010a6d18ac8a7d6e8bb63ff47"`,
    );
    await queryRunner.query(`DROP TABLE "study_abroad_checklists"`);
    await queryRunner.query(`DROP TABLE "corporate_checklists"`);
  }
}
