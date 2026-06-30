import { MigrationInterface, QueryRunner } from "typeorm";

export class AddTableForScrapCorporates1753192372879 implements MigrationInterface {
    name = 'AddTableForScrapCorporates1753192372879'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "scrap_corporates" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "userId" uuid, "corporateId" uuid, CONSTRAINT "UQ_67d71f133a6faaf89182fcf3963" UNIQUE ("userId", "corporateId"), CONSTRAINT "PK_f9d071967fbf37a68dd69c170e6" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "scrap_corporates" ADD CONSTRAINT "FK_c016a3de5ff4df2b0494541b3a4" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "scrap_corporates" ADD CONSTRAINT "FK_cb1287e0ef7ff89dfbf45729e2f" FOREIGN KEY ("corporateId") REFERENCES "corporates"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "scrap_corporates" DROP CONSTRAINT "FK_cb1287e0ef7ff89dfbf45729e2f"`);
        await queryRunner.query(`ALTER TABLE "scrap_corporates" DROP CONSTRAINT "FK_c016a3de5ff4df2b0494541b3a4"`);
        await queryRunner.query(`DROP TABLE "scrap_corporates"`);
    }

}
