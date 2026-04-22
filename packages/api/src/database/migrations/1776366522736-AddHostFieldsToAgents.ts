import { MigrationInterface, QueryRunner } from "typeorm";

export class AddHostFieldsToAgents1776366522736 implements MigrationInterface {
    name = 'AddHostFieldsToAgents1776366522736'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."agents_kycstatus_enum" AS ENUM('not_submitted', 'pending', 'approved', 'rejected')`);
        await queryRunner.query(`CREATE TYPE "public"."agents_approvalstatus_enum" AS ENUM('pending', 'approved', 'rejected', 'suspended')`);

        await queryRunner.query(`ALTER TABLE "agents" ADD COLUMN IF NOT EXISTS "userId" character varying(36) UNIQUE`);
        await queryRunner.query(`ALTER TABLE "agents" ADD COLUMN IF NOT EXISTS "kycStatus" "public"."agents_kycstatus_enum" NOT NULL DEFAULT 'not_submitted'`);
        await queryRunner.query(`ALTER TABLE "agents" ADD COLUMN IF NOT EXISTS "approvalStatus" "public"."agents_approvalstatus_enum" NOT NULL DEFAULT 'pending'`);
        await queryRunner.query(`ALTER TABLE "agents" ADD COLUMN IF NOT EXISTS "trainingCompleted" boolean NOT NULL DEFAULT false`);
        await queryRunner.query(`ALTER TABLE "agents" ADD COLUMN IF NOT EXISTS "upiId" character varying(100)`);
        await queryRunner.query(`ALTER TABLE "agents" ADD COLUMN IF NOT EXISTS "bankAccountName" character varying(100)`);
        await queryRunner.query(`ALTER TABLE "agents" ADD COLUMN IF NOT EXISTS "bankAccountNumber" character varying(20)`);
        await queryRunner.query(`ALTER TABLE "agents" ADD COLUMN IF NOT EXISTS "bankIfsc" character varying(11)`);
        await queryRunner.query(`ALTER TABLE "agents" ADD COLUMN IF NOT EXISTS "availabilitySchedule" jsonb`);
        await queryRunner.query(`ALTER TABLE "agents" ADD COLUMN IF NOT EXISTS "kycIdDocUrl" character varying(255)`);
        await queryRunner.query(`ALTER TABLE "agents" ADD COLUMN IF NOT EXISTS "kycSelfieUrl" character varying(255)`);
        await queryRunner.query(`ALTER TABLE "agents" ADD COLUMN IF NOT EXISTS "dateOfBirth" date`);
        await queryRunner.query(`ALTER TABLE "agents" ADD COLUMN IF NOT EXISTS "interestTags" text`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "agents" DROP COLUMN IF EXISTS "interestTags"`);
        await queryRunner.query(`ALTER TABLE "agents" DROP COLUMN IF EXISTS "dateOfBirth"`);
        await queryRunner.query(`ALTER TABLE "agents" DROP COLUMN IF EXISTS "kycSelfieUrl"`);
        await queryRunner.query(`ALTER TABLE "agents" DROP COLUMN IF EXISTS "kycIdDocUrl"`);
        await queryRunner.query(`ALTER TABLE "agents" DROP COLUMN IF EXISTS "availabilitySchedule"`);
        await queryRunner.query(`ALTER TABLE "agents" DROP COLUMN IF EXISTS "bankIfsc"`);
        await queryRunner.query(`ALTER TABLE "agents" DROP COLUMN IF EXISTS "bankAccountNumber"`);
        await queryRunner.query(`ALTER TABLE "agents" DROP COLUMN IF EXISTS "bankAccountName"`);
        await queryRunner.query(`ALTER TABLE "agents" DROP COLUMN IF EXISTS "upiId"`);
        await queryRunner.query(`ALTER TABLE "agents" DROP COLUMN IF EXISTS "trainingCompleted"`);
        await queryRunner.query(`ALTER TABLE "agents" DROP COLUMN IF EXISTS "approvalStatus"`);
        await queryRunner.query(`ALTER TABLE "agents" DROP COLUMN IF EXISTS "kycStatus"`);
        await queryRunner.query(`ALTER TABLE "agents" DROP COLUMN IF EXISTS "userId"`);
        await queryRunner.query(`DROP TYPE IF EXISTS "public"."agents_approvalstatus_enum"`);
        await queryRunner.query(`DROP TYPE IF EXISTS "public"."agents_kycstatus_enum"`);
    }
}
