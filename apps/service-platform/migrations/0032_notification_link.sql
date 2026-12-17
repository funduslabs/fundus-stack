-- The page a notification is about (`Webhooks and realtime.md`, Notifications): the link of its template, filled in.
ALTER TABLE "platform"."notifications_notification" ADD COLUMN "link" text;
