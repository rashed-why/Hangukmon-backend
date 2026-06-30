import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddJobSeekerstatusToResume1755505253379
  implements MigrationInterface
{
  name = 'AddJobSeekerstatusToResume1755505253379';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "resumes" ADD "jobSeekerStatus" boolean NOT NULL DEFAULT false`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "resumes" DROP COLUMN "jobSeekerStatus"`,
    );
  }
}
