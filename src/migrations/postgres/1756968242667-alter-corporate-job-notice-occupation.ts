import { MigrationInterface, QueryRunner } from "typeorm";

export class AlterCorporateJobNoticeOccupation1756968242667 implements MigrationInterface {
    name = 'AlterCorporateJobNoticeOccupation1756968242667'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "job_notices"
            ALTER COLUMN "occupation" TYPE text[] USING 
            CASE 
                WHEN "occupation" IS NULL THEN NULL
                ELSE regexp_split_to_array(
                    regexp_replace("occupation", '\\s*,\\s*', ',', 'g'),
                    ','
                )
            END
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "job_notices"
            ALTER COLUMN "occupation" TYPE text USING 
            array_to_string("occupation", ', ')
        `);
    }
}
