import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterRevertUniqueConstraintsOnNoticeEntityAndUser1755681838314
  implements MigrationInterface
{
  name = 'AlterRevertUniqueConstraintsOnNoticeEntityAndUser1755681838314';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "job_applications" ADD CONSTRAINT "UQ_31077c9047dd961f1a868a0958e" UNIQUE ("user_id", "notice_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "school_applications" ADD CONSTRAINT "UQ_4efdc7314b3874e54ef148af7e7" UNIQUE ("user_id", "notice_id")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "school_applications" DROP CONSTRAINT "UQ_4efdc7314b3874e54ef148af7e7"`,
    );
    await queryRunner.query(
      `ALTER TABLE "job_applications" DROP CONSTRAINT "UQ_31077c9047dd961f1a868a0958e"`,
    );
  }
}
