import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterMemoEntity1755590992780 implements MigrationInterface {
  name = 'AlterMemoEntity1755590992780';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "memos" ADD "creatorId" uuid`);
    await queryRunner.query(
      `ALTER TABLE "memos" ADD CONSTRAINT "FK_595ab2e58db8920f9147b44f6c7" FOREIGN KEY ("creatorId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "memos" DROP CONSTRAINT "FK_595ab2e58db8920f9147b44f6c7"`,
    );
    await queryRunner.query(`ALTER TABLE "memos" DROP COLUMN "creatorId"`);
  }
}
