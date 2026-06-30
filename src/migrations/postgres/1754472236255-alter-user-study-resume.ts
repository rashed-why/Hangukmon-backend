import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterUserStudyResume1754472236255 implements MigrationInterface {
  name = 'AlterUserStudyResume1754472236255';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "study_resumes" ADD "gender" character varying DEFAULT 'male'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "study_resumes" DROP COLUMN "gender"`);
  }
}