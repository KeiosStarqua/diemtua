-- Remove the original demo/seed locations (approved by user) and any rows pointing at them
DELETE FROM `savedLocation` WHERE `locationId` IN ('anh-duong', 'binh-an', 'nang-mai', 'nhidong-tamly', 'mam-xanh', 'huong-duong', 'tan-binh', 'sao-mai');--> statement-breakpoint
DELETE FROM `locationVerification` WHERE `locationId` IN ('anh-duong', 'binh-an', 'nang-mai', 'nhidong-tamly', 'mam-xanh', 'huong-duong', 'tan-binh', 'sao-mai');--> statement-breakpoint
DELETE FROM `review` WHERE `locationId` IN ('anh-duong', 'binh-an', 'nang-mai', 'nhidong-tamly', 'mam-xanh', 'huong-duong', 'tan-binh', 'sao-mai');--> statement-breakpoint
DELETE FROM `report` WHERE `locationId` IN ('anh-duong', 'binh-an', 'nang-mai', 'nhidong-tamly', 'mam-xanh', 'huong-duong', 'tan-binh', 'sao-mai');--> statement-breakpoint
DELETE FROM `location` WHERE `id` IN ('anh-duong', 'binh-an', 'nang-mai', 'nhidong-tamly', 'mam-xanh', 'huong-duong', 'tan-binh', 'sao-mai');
