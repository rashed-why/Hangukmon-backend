import { MigrationInterface, QueryRunner } from "typeorm";

export class AlterApplicationForNotice1753080875822 implements MigrationInterface {
    name = 'AlterApplicationForNotice1753080875822'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "school_applications" DROP CONSTRAINT "FK_53498244bcc0d19e44a0fe30f80"`);
        await queryRunner.query(`ALTER TABLE "school_applications" DROP CONSTRAINT "UQ_62114b55d80e05c3bbe7e0ac1fa"`);
        await queryRunner.query(`ALTER TABLE "school_applications" RENAME COLUMN "school_id" TO "notice_id"`);
        await queryRunner.query(`ALTER TABLE "school_applications" ADD CONSTRAINT "UQ_4efdc7314b3874e54ef148af7e7" UNIQUE ("user_id", "notice_id")`);
        await queryRunner.query(`ALTER TABLE "school_applications" ADD CONSTRAINT "FK_653db47ec770c2cddd82d866cb9" FOREIGN KEY ("notice_id") REFERENCES "school_notices"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "school_applications" DROP CONSTRAINT "FK_653db47ec770c2cddd82d866cb9"`);
        await queryRunner.query(`ALTER TABLE "school_applications" DROP CONSTRAINT "UQ_4efdc7314b3874e54ef148af7e7"`);
        await queryRunner.query(`ALTER TABLE "school_applications" RENAME COLUMN "notice_id" TO "school_id"`);
        await queryRunner.query(`ALTER TABLE "school_applications" ADD CONSTRAINT "UQ_62114b55d80e05c3bbe7e0ac1fa" UNIQUE ("user_id", "school_id")`);
        await queryRunner.query(`ALTER TABLE "school_applications" ADD CONSTRAINT "FK_53498244bcc0d19e44a0fe30f80" FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
