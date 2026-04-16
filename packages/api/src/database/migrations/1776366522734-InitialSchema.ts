import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1776366522734 implements MigrationInterface {
    name = 'InitialSchema1776366522734'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "call_ratings" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "callId" uuid NOT NULL, "userId" uuid NOT NULL, "agentId" uuid NOT NULL, "rating" integer NOT NULL, "review" text, "tags" text, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "REL_b237e648d7776202bb78c6af7a" UNIQUE ("callId"), CONSTRAINT "PK_82614b8636796b7e02189ba8dfc" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."agents_gender_enum" AS ENUM('male', 'female', 'other')`);
        await queryRunner.query(`CREATE TYPE "public"."agents_status_enum" AS ENUM('active', 'inactive', 'busy', 'offline')`);
        await queryRunner.query(`CREATE TABLE "agents" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "phone" character varying(15) NOT NULL, "name" character varying(100) NOT NULL, "email" character varying(255), "profileImage" character varying(255), "bio" text, "gender" "public"."agents_gender_enum" NOT NULL DEFAULT 'female', "age" integer, "status" "public"."agents_status_enum" NOT NULL DEFAULT 'offline', "rating" numeric(3,2) NOT NULL DEFAULT '0', "totalCalls" integer NOT NULL DEFAULT '0', "totalMinutes" integer NOT NULL DEFAULT '0', "languages" text, "specialties" text, "isVerified" boolean NOT NULL DEFAULT true, "isActive" boolean NOT NULL DEFAULT true, "deviceToken" character varying(255), "deviceType" character varying(50), "lastOnlineAt" TIMESTAMP, "lastLoginAt" TIMESTAMP, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_9cc5b4b9688d72b86b87f4f0a06" UNIQUE ("phone"), CONSTRAINT "PK_9c653f28ae19c5884d5baf6a1d9" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."calls_calltype_enum" AS ENUM('audio', 'video')`);
        await queryRunner.query(`CREATE TYPE "public"."calls_status_enum" AS ENUM('initiated', 'ringing', 'connected', 'ended', 'cancelled', 'failed', 'busy', 'no_answer')`);
        await queryRunner.query(`CREATE TABLE "calls" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" uuid NOT NULL, "agentId" uuid NOT NULL, "callType" "public"."calls_calltype_enum" NOT NULL DEFAULT 'video', "status" "public"."calls_status_enum" NOT NULL DEFAULT 'initiated', "agoraChannelName" character varying(255), "agoraToken" character varying(500), "startedAt" TIMESTAMP, "endedAt" TIMESTAMP, "durationSeconds" integer NOT NULL DEFAULT '0', "chargePerInterval" numeric(10,2) NOT NULL DEFAULT '0', "totalCharge" numeric(10,2) NOT NULL DEFAULT '0', "isFirstCall" boolean NOT NULL DEFAULT false, "endReason" character varying(255), "metadata" jsonb, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_d9171d91f8dd1a649659f1b6a20" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."notifications_type_enum" AS ENUM('call_request', 'call_missed', 'payment_success', 'payment_failed', 'low_balance', 'wallet_credited', 'rating_received', 'promotional', 'system')`);
        await queryRunner.query(`CREATE TYPE "public"."notifications_status_enum" AS ENUM('sent', 'delivered', 'read', 'failed')`);
        await queryRunner.query(`CREATE TABLE "notifications" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" uuid, "type" "public"."notifications_type_enum" NOT NULL, "title" character varying(255) NOT NULL, "body" text NOT NULL, "data" jsonb, "status" "public"."notifications_status_enum" NOT NULL DEFAULT 'sent', "readAt" TIMESTAMP, "fcmMessageId" character varying(255), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_6a72c3c0f683f6462415e653c3a" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "phone" character varying(15) NOT NULL, "name" character varying(100), "email" character varying(255), "profileImage" character varying(255), "language" character varying(10) NOT NULL DEFAULT 'en', "isFirstCall" boolean NOT NULL DEFAULT true, "isActive" boolean NOT NULL DEFAULT true, "deviceToken" character varying(255), "deviceType" character varying(50), "lastLoginAt" TIMESTAMP, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_a000cca60bcf04454e727699490" UNIQUE ("phone"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."payments_status_enum" AS ENUM('created', 'pending', 'authorized', 'captured', 'failed', 'refunded', 'cancelled')`);
        await queryRunner.query(`CREATE TYPE "public"."payments_method_enum" AS ENUM('razorpay', 'upi', 'card', 'net_banking', 'wallet')`);
        await queryRunner.query(`CREATE TABLE "payments" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" uuid NOT NULL, "razorpayOrderId" character varying(255) NOT NULL, "razorpayPaymentId" character varying(255), "razorpaySignature" character varying(255), "amount" numeric(10,2) NOT NULL, "currency" character varying(3) NOT NULL DEFAULT 'INR', "status" "public"."payments_status_enum" NOT NULL DEFAULT 'created', "method" "public"."payments_method_enum", "description" character varying(255), "failureReason" text, "razorpayResponse" jsonb, "metadata" jsonb, "paidAt" TIMESTAMP, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_0d65ce2454954e71c67ea424c40" UNIQUE ("razorpayOrderId"), CONSTRAINT "PK_197ab7af18c93fbb0c9b28b4a59" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."wallet_transactions_type_enum" AS ENUM('deposit', 'withdrawal', 'call_charge', 'call_earning', 'refund', 'bonus')`);
        await queryRunner.query(`CREATE TYPE "public"."wallet_transactions_status_enum" AS ENUM('pending', 'completed', 'failed', 'cancelled')`);
        await queryRunner.query(`CREATE TABLE "wallet_transactions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "walletId" uuid NOT NULL, "type" "public"."wallet_transactions_type_enum" NOT NULL, "amount" numeric(10,2) NOT NULL, "balanceBefore" numeric(10,2) NOT NULL, "balanceAfter" numeric(10,2) NOT NULL, "status" "public"."wallet_transactions_status_enum" NOT NULL DEFAULT 'pending', "description" character varying(255), "callId" uuid, "paymentId" uuid, "metadata" jsonb, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_5120f131bde2cda940ec1a621db" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."wallets_type_enum" AS ENUM('user', 'agent')`);
        await queryRunner.query(`CREATE TABLE "wallets" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "type" "public"."wallets_type_enum" NOT NULL, "userId" uuid, "agentId" uuid, "balance" numeric(10,2) NOT NULL DEFAULT '0', "totalDeposits" numeric(10,2) NOT NULL DEFAULT '0', "totalWithdrawals" numeric(10,2) NOT NULL DEFAULT '0', "totalSpent" numeric(10,2) NOT NULL DEFAULT '0', "totalEarned" numeric(10,2) NOT NULL DEFAULT '0', "isActive" boolean NOT NULL DEFAULT true, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "REL_2ecdb33f23e9a6fc392025c0b9" UNIQUE ("userId"), CONSTRAINT "REL_087d0107801da7fb56b0795444" UNIQUE ("agentId"), CONSTRAINT "PK_8402e5df5a30a229380e83e4f7e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."admin_users_role_enum" AS ENUM('super_admin', 'admin', 'moderator', 'support')`);
        await queryRunner.query(`CREATE TABLE "admin_users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "email" character varying(255) NOT NULL, "passwordHash" character varying(255) NOT NULL, "name" character varying(100) NOT NULL, "role" "public"."admin_users_role_enum" NOT NULL DEFAULT 'support', "isActive" boolean NOT NULL DEFAULT true, "lastLoginAt" TIMESTAMP, "permissions" text, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_dcd0c8a4b10af9c986e510b9ecc" UNIQUE ("email"), CONSTRAINT "PK_06744d221bb6145dc61e5dc441d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."otp_verifications_status_enum" AS ENUM('pending', 'verified', 'expired', 'failed')`);
        await queryRunner.query(`CREATE TABLE "otp_verifications" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "phone" character varying(15) NOT NULL, "otp" character varying(6) NOT NULL, "status" "public"."otp_verifications_status_enum" NOT NULL DEFAULT 'pending', "attemptCount" integer NOT NULL DEFAULT '0', "expiresAt" TIMESTAMP NOT NULL, "verifiedAt" TIMESTAMP, "purpose" character varying(50), "metadata" jsonb, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_91d17e75ac3182dba6701869b39" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "call_ratings" ADD CONSTRAINT "FK_b237e648d7776202bb78c6af7a2" FOREIGN KEY ("callId") REFERENCES "calls"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "call_ratings" ADD CONSTRAINT "FK_42609b4b65d566bffb5cf35c587" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "call_ratings" ADD CONSTRAINT "FK_dda5fd6e72a86ef07e1c08e1ef6" FOREIGN KEY ("agentId") REFERENCES "agents"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "calls" ADD CONSTRAINT "FK_c8fa72c7e9c20cf08aa141f8232" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "calls" ADD CONSTRAINT "FK_b1dec80edb40b218289265eccd7" FOREIGN KEY ("agentId") REFERENCES "agents"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "notifications" ADD CONSTRAINT "FK_692a909ee0fa9383e7859f9b406" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "payments" ADD CONSTRAINT "FK_d35cb3c13a18e1ea1705b2817b1" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "wallet_transactions" ADD CONSTRAINT "FK_8a94d9d61a2b05123710b325fbf" FOREIGN KEY ("walletId") REFERENCES "wallets"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "wallet_transactions" ADD CONSTRAINT "FK_6ae042338440087255cec0b7c0a" FOREIGN KEY ("callId") REFERENCES "calls"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "wallet_transactions" ADD CONSTRAINT "FK_154435de0ddfa1edafd4f701293" FOREIGN KEY ("paymentId") REFERENCES "payments"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "wallets" ADD CONSTRAINT "FK_2ecdb33f23e9a6fc392025c0b97" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "wallets" ADD CONSTRAINT "FK_087d0107801da7fb56b07954441" FOREIGN KEY ("agentId") REFERENCES "agents"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "wallets" DROP CONSTRAINT "FK_087d0107801da7fb56b07954441"`);
        await queryRunner.query(`ALTER TABLE "wallets" DROP CONSTRAINT "FK_2ecdb33f23e9a6fc392025c0b97"`);
        await queryRunner.query(`ALTER TABLE "wallet_transactions" DROP CONSTRAINT "FK_154435de0ddfa1edafd4f701293"`);
        await queryRunner.query(`ALTER TABLE "wallet_transactions" DROP CONSTRAINT "FK_6ae042338440087255cec0b7c0a"`);
        await queryRunner.query(`ALTER TABLE "wallet_transactions" DROP CONSTRAINT "FK_8a94d9d61a2b05123710b325fbf"`);
        await queryRunner.query(`ALTER TABLE "payments" DROP CONSTRAINT "FK_d35cb3c13a18e1ea1705b2817b1"`);
        await queryRunner.query(`ALTER TABLE "notifications" DROP CONSTRAINT "FK_692a909ee0fa9383e7859f9b406"`);
        await queryRunner.query(`ALTER TABLE "calls" DROP CONSTRAINT "FK_b1dec80edb40b218289265eccd7"`);
        await queryRunner.query(`ALTER TABLE "calls" DROP CONSTRAINT "FK_c8fa72c7e9c20cf08aa141f8232"`);
        await queryRunner.query(`ALTER TABLE "call_ratings" DROP CONSTRAINT "FK_dda5fd6e72a86ef07e1c08e1ef6"`);
        await queryRunner.query(`ALTER TABLE "call_ratings" DROP CONSTRAINT "FK_42609b4b65d566bffb5cf35c587"`);
        await queryRunner.query(`ALTER TABLE "call_ratings" DROP CONSTRAINT "FK_b237e648d7776202bb78c6af7a2"`);
        await queryRunner.query(`DROP TABLE "otp_verifications"`);
        await queryRunner.query(`DROP TYPE "public"."otp_verifications_status_enum"`);
        await queryRunner.query(`DROP TABLE "admin_users"`);
        await queryRunner.query(`DROP TYPE "public"."admin_users_role_enum"`);
        await queryRunner.query(`DROP TABLE "wallets"`);
        await queryRunner.query(`DROP TYPE "public"."wallets_type_enum"`);
        await queryRunner.query(`DROP TABLE "wallet_transactions"`);
        await queryRunner.query(`DROP TYPE "public"."wallet_transactions_status_enum"`);
        await queryRunner.query(`DROP TYPE "public"."wallet_transactions_type_enum"`);
        await queryRunner.query(`DROP TABLE "payments"`);
        await queryRunner.query(`DROP TYPE "public"."payments_method_enum"`);
        await queryRunner.query(`DROP TYPE "public"."payments_status_enum"`);
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP TABLE "notifications"`);
        await queryRunner.query(`DROP TYPE "public"."notifications_status_enum"`);
        await queryRunner.query(`DROP TYPE "public"."notifications_type_enum"`);
        await queryRunner.query(`DROP TABLE "calls"`);
        await queryRunner.query(`DROP TYPE "public"."calls_status_enum"`);
        await queryRunner.query(`DROP TYPE "public"."calls_calltype_enum"`);
        await queryRunner.query(`DROP TABLE "agents"`);
        await queryRunner.query(`DROP TYPE "public"."agents_status_enum"`);
        await queryRunner.query(`DROP TYPE "public"."agents_gender_enum"`);
        await queryRunner.query(`DROP TABLE "call_ratings"`);
    }

}
