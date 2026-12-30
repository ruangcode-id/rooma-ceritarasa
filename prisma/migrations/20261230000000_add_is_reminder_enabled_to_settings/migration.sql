-- AlterTable
ALTER TABLE "restaurant_settings" ADD COLUMN IF NOT EXISTS "is_reminder_enabled" BOOLEAN NOT NULL DEFAULT true;

