import { MigrationInterface, QueryRunner } from "typeorm";

export class AddRegionIndex1757771548410 implements MigrationInterface {
    name = 'AddRegionIndex1757771548410'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE INDEX "IDX_1f2339a7dd37c4086aca8a7318" ON "schools" ("region") `);
        await queryRunner.query(`CREATE INDEX "IDX_0f4e2d3b5e6f4c8f4e6f4c8f4e" ON "school_notices" ("region") `);
        await queryRunner.query(`CREATE INDEX "IDX_5c3e2d3b5e6f4c8f4e6f4c8f4e" ON "corporates" ("region") `);
        await queryRunner.query(`CREATE INDEX "IDX_1f2339a7dd47c4086aca8a7318" ON "job_notices" ("region") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_1f2339a7dd37c4086aca8a7318"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_5c3e2d3b5e6f4c8f4e6f4c8f4e"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_0f4e2d3b5e6f4c8f4e6f4c8f4e"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_1f2339a7dd47c4086aca8a7318"`);
    }

}
