import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateSchoolTable1751978464067 implements MigrationInterface {
    name = 'CreateSchoolTable1751978464067'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "school_images" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "imageUrl" character varying NOT NULL, "sortOrder" integer, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "schoolId" uuid, CONSTRAINT "PK_3a21dbd38b528503d3740688bf5" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "schools" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "region" character varying NOT NULL, "introduction" text NOT NULL, "address" character varying NOT NULL, "phoneNumber" character varying NOT NULL, "websiteUrl" character varying NOT NULL, "popularDepartments" character varying NOT NULL, "characteristics" text NOT NULL, "employmentRate" double precision NOT NULL, "freshmanCompetitionRate" double precision NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "createdById" uuid, CONSTRAINT "UQ_32fbaf4feccea51ef7aeefa62bb" UNIQUE ("name"), CONSTRAINT "PK_95b932e47ac129dd8e23a0db548" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "school_images" ADD CONSTRAINT "FK_b4efbe0be5d4813ab425cfd8a3d" FOREIGN KEY ("schoolId") REFERENCES "schools"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "schools" ADD CONSTRAINT "FK_0dc2c553729170f664abc6992b1" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "schools" DROP CONSTRAINT "FK_0dc2c553729170f664abc6992b1"`);
        await queryRunner.query(`ALTER TABLE "school_images" DROP CONSTRAINT "FK_b4efbe0be5d4813ab425cfd8a3d"`);
        await queryRunner.query(`DROP TABLE "schools"`);
        await queryRunner.query(`DROP TABLE "school_images"`);
    }

}
