import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCascadeDeleteForRelationship1753108656383 implements MigrationInterface {
    name = 'AddCascadeDeleteForRelationship1753108656383'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "school_images" DROP CONSTRAINT "FK_b4efbe0be5d4813ab425cfd8a3d"`);
        await queryRunner.query(`ALTER TABLE "school_notices" DROP CONSTRAINT "FK_d59558f35d1c8da0bc137bc80e1"`);
        await queryRunner.query(`ALTER TABLE "school_application_documents" DROP CONSTRAINT "FK_18b5803834a2371307074389102"`);
        await queryRunner.query(`ALTER TABLE "school_applications" DROP CONSTRAINT "FK_653db47ec770c2cddd82d866cb9"`);
        await queryRunner.query(`ALTER TABLE "school_applications" DROP CONSTRAINT "FK_53364e9bb6baed7da7ec6b65161"`);
        await queryRunner.query(`ALTER TABLE "school_images" ADD CONSTRAINT "FK_b4efbe0be5d4813ab425cfd8a3d" FOREIGN KEY ("schoolId") REFERENCES "schools"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "school_notices" ADD CONSTRAINT "FK_d59558f35d1c8da0bc137bc80e1" FOREIGN KEY ("schoolId") REFERENCES "schools"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "school_application_documents" ADD CONSTRAINT "FK_15397f105fb3ccf10197a8abc6c" FOREIGN KEY ("school_application_id") REFERENCES "school_applications"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "school_applications" ADD CONSTRAINT "FK_653db47ec770c2cddd82d866cb9" FOREIGN KEY ("notice_id") REFERENCES "school_notices"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "school_applications" DROP CONSTRAINT "FK_653db47ec770c2cddd82d866cb9"`);
        await queryRunner.query(`ALTER TABLE "school_applications" DROP CONSTRAINT "FK_53364e9bb6baed7da7ec6b65161"`);
        await queryRunner.query(`ALTER TABLE "school_application_documents" DROP CONSTRAINT "FK_15397f105fb3ccf10197a8abc6c"`);
        await queryRunner.query(`ALTER TABLE "school_notices" DROP CONSTRAINT "FK_d59558f35d1c8da0bc137bc80e1"`);
        await queryRunner.query(`ALTER TABLE "school_images" DROP CONSTRAINT "FK_b4efbe0be5d4813ab425cfd8a3d"`);
        await queryRunner.query(`ALTER TABLE "school_applications" ADD CONSTRAINT "FK_653db47ec770c2cddd82d866cb9" FOREIGN KEY ("notice_id") REFERENCES "school_notices"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "school_application_documents" ADD CONSTRAINT "FK_18b5803834a2371307074389102" FOREIGN KEY ("school_application_id") REFERENCES "school_applications"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "school_notices" ADD CONSTRAINT "FK_d59558f35d1c8da0bc137bc80e1" FOREIGN KEY ("schoolId") REFERENCES "schools"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "school_images" ADD CONSTRAINT "FK_b4efbe0be5d4813ab425cfd8a3d" FOREIGN KEY ("schoolId") REFERENCES "schools"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
