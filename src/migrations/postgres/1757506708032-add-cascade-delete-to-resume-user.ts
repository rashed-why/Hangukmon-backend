import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCascadeDeleteToResumeUser1757506708032 implements MigrationInterface {
    name = 'AddCascadeDeleteToResumeUser1757506708032'

     public async up(queryRunner: QueryRunner): Promise<void> {
        // Drop the existing foreign key
        await queryRunner.query(`
            ALTER TABLE "resumes" DROP CONSTRAINT "FK_339097f7bb65e85c34f033df05b"
        `);
        // Add the new foreign key with ON DELETE CASCADE
        await queryRunner.query(`
            ALTER TABLE "resumes"
            ADD CONSTRAINT "FK_339097f7bb65e85c34f033df05b"
            FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Drop the cascade foreign key
        await queryRunner.query(`
            ALTER TABLE "resumes" DROP CONSTRAINT "FK_339097f7bb65e85c34f033df05b"
        `);
        // Restore the original foreign key (NO ACTION)
        await queryRunner.query(`
            ALTER TABLE "resumes"
            ADD CONSTRAINT "FK_339097f7bb65e85c34f033df05b"
            FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION
        `);
    }

}
