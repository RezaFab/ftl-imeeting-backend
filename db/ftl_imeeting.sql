SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for consumption_types
-- ----------------------------
DROP TABLE IF EXISTS `consumption_types`;
CREATE TABLE `consumption_types`  (
  `id` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `label` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of consumption_types
-- ----------------------------
INSERT INTO `consumption_types` VALUES ('KOPI_TEH', 'Kopi dan Teh', '2026-04-27 09:35:25.634', '2026-04-27 09:35:25.634');
INSERT INTO `consumption_types` VALUES ('MAKAN_MALAM', 'Makan Malam', '2026-04-27 09:35:25.634', '2026-04-27 09:35:25.634');
INSERT INTO `consumption_types` VALUES ('MAKAN_SIANG', 'Makan Siang', '2026-04-27 09:35:25.634', '2026-04-27 09:35:25.634');
INSERT INTO `consumption_types` VALUES ('SNACK_PAGI', 'Snack Pagi', '2026-04-27 09:35:25.634', '2026-04-27 09:35:25.634');
INSERT INTO `consumption_types` VALUES ('SNACK_SIANG', 'Snack Siang', '2026-04-27 09:35:25.634', '2026-04-27 09:35:25.634');

-- ----------------------------
-- Table structure for meeting_booking_consumptions
-- ----------------------------
DROP TABLE IF EXISTS `meeting_booking_consumptions`;
CREATE TABLE `meeting_booking_consumptions`  (
  `bookingId` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `consumptionTypeId` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`bookingId`, `consumptionTypeId`) USING BTREE,
  INDEX `meeting_booking_consumptions_consumptionTypeId_fkey`(`consumptionTypeId` ASC) USING BTREE,
  CONSTRAINT `meeting_booking_consumptions_bookingId_fkey` FOREIGN KEY (`bookingId`) REFERENCES `meeting_bookings` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `meeting_booking_consumptions_consumptionTypeId_fkey` FOREIGN KEY (`consumptionTypeId`) REFERENCES `consumption_types` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of meeting_booking_consumptions
-- ----------------------------
INSERT INTO `meeting_booking_consumptions` VALUES ('bk_001', 'KOPI_TEH');
INSERT INTO `meeting_booking_consumptions` VALUES ('bk_001', 'SNACK_PAGI');
INSERT INTO `meeting_booking_consumptions` VALUES ('bk_002', 'MAKAN_SIANG');
INSERT INTO `meeting_booking_consumptions` VALUES ('bk_002', 'SNACK_SIANG');
INSERT INTO `meeting_booking_consumptions` VALUES ('bk_003', 'KOPI_TEH');
INSERT INTO `meeting_booking_consumptions` VALUES ('bk_004', 'MAKAN_SIANG');
INSERT INTO `meeting_booking_consumptions` VALUES ('bk_004', 'SNACK_PAGI');
INSERT INTO `meeting_booking_consumptions` VALUES ('bk_005', 'KOPI_TEH');
INSERT INTO `meeting_booking_consumptions` VALUES ('bk_005', 'MAKAN_SIANG');
INSERT INTO `meeting_booking_consumptions` VALUES ('bk_005', 'SNACK_SIANG');
INSERT INTO `meeting_booking_consumptions` VALUES ('bk_006', 'MAKAN_SIANG');
INSERT INTO `meeting_booking_consumptions` VALUES ('bk_006', 'SNACK_SIANG');
INSERT INTO `meeting_booking_consumptions` VALUES ('bk_007', 'KOPI_TEH');
INSERT INTO `meeting_booking_consumptions` VALUES ('bk_007', 'SNACK_SIANG');
INSERT INTO `meeting_booking_consumptions` VALUES ('bk_008', 'SNACK_PAGI');
INSERT INTO `meeting_booking_consumptions` VALUES ('bk_009', 'KOPI_TEH');
INSERT INTO `meeting_booking_consumptions` VALUES ('bk_009', 'MAKAN_SIANG');
INSERT INTO `meeting_booking_consumptions` VALUES ('bk_010', 'MAKAN_MALAM');
INSERT INTO `meeting_booking_consumptions` VALUES ('bk_010', 'SNACK_SIANG');

-- ----------------------------
-- Table structure for meeting_bookings
-- ----------------------------
DROP TABLE IF EXISTS `meeting_bookings`;
CREATE TABLE `meeting_bookings`  (
  `id` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `unitId` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `roomId` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `meetingDate` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `startTime` varchar(5) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `endTime` varchar(5) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `participantCount` int NOT NULL,
  `consumptionAmount` int NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_booking_room_schedule`(`roomId` ASC, `meetingDate` ASC, `startTime` ASC, `endTime` ASC) USING BTREE,
  INDEX `idx_booking_unit`(`unitId` ASC) USING BTREE,
  CONSTRAINT `meeting_bookings_roomId_fkey` FOREIGN KEY (`roomId`) REFERENCES `meeting_rooms` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `meeting_bookings_unitId_fkey` FOREIGN KEY (`unitId`) REFERENCES `units` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of meeting_bookings
-- ----------------------------
INSERT INTO `meeting_bookings` VALUES ('bk_001', 'u_001', 'r_001', '2026-05-01', '09:00', '10:30', 8, 120000, '2026-04-27 09:35:25.655', '2026-04-27 09:35:25.655');
INSERT INTO `meeting_bookings` VALUES ('bk_002', 'u_002', 'r_002', '2026-05-01', '11:00', '13:00', 10, 250000, '2026-04-27 09:35:25.661', '2026-04-27 09:35:25.661');
INSERT INTO `meeting_bookings` VALUES ('bk_003', 'u_003', 'r_003', '2026-05-01', '14:00', '15:30', 6, 80000, '2026-04-27 09:35:25.665', '2026-04-27 09:35:25.665');
INSERT INTO `meeting_bookings` VALUES ('bk_004', 'u_004', 'r_004', '2026-05-02', '09:00', '11:00', 12, 300000, '2026-04-27 09:35:25.668', '2026-04-27 09:35:25.668');
INSERT INTO `meeting_bookings` VALUES ('bk_005', 'u_005', 'r_005', '2026-05-02', '13:00', '15:00', 18, 420000, '2026-04-27 09:35:25.673', '2026-04-27 09:35:25.673');
INSERT INTO `meeting_bookings` VALUES ('bk_006', 'u_001', 'r_001', '2026-05-03', '10:00', '12:00', 9, 270000, '2026-04-27 09:35:25.676', '2026-04-27 09:35:25.676');
INSERT INTO `meeting_bookings` VALUES ('bk_007', 'u_002', 'r_002', '2026-05-03', '14:00', '16:00', 11, 190000, '2026-04-27 09:35:25.680', '2026-04-27 09:35:25.680');
INSERT INTO `meeting_bookings` VALUES ('bk_008', 'u_003', 'r_003', '2026-05-04', '09:30', '11:00', 7, 90000, '2026-04-27 09:35:25.683', '2026-04-27 09:35:25.683');
INSERT INTO `meeting_bookings` VALUES ('bk_009', 'u_004', 'r_004', '2026-05-04', '13:00', '15:30', 14, 350000, '2026-04-27 09:35:25.687', '2026-04-27 09:35:25.687');
INSERT INTO `meeting_bookings` VALUES ('bk_010', 'u_005', 'r_005', '2026-05-05', '10:00', '12:30', 16, 380000, '2026-04-27 09:35:25.690', '2026-04-27 09:35:25.690');

-- ----------------------------
-- Table structure for meeting_rooms
-- ----------------------------
DROP TABLE IF EXISTS `meeting_rooms`;
CREATE TABLE `meeting_rooms`  (
  `id` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `unitId` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `capacity` int NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_room_unit_name`(`unitId` ASC, `name` ASC) USING BTREE,
  INDEX `idx_room_unit`(`unitId` ASC) USING BTREE,
  CONSTRAINT `meeting_rooms_unitId_fkey` FOREIGN KEY (`unitId`) REFERENCES `units` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of meeting_rooms
-- ----------------------------
INSERT INTO `meeting_rooms` VALUES ('r_001', 'u_001', 'Ruang Prambanan', 10, '2026-04-27 09:35:25.630', '2026-04-27 09:35:25.630');
INSERT INTO `meeting_rooms` VALUES ('r_002', 'u_002', 'Ruang Borobudur', 10, '2026-04-27 09:35:25.630', '2026-04-27 09:36:02.572');
INSERT INTO `meeting_rooms` VALUES ('r_003', 'u_003', 'Ruang Bromo', 8, '2026-04-27 09:35:25.630', '2026-04-27 09:35:25.630');
INSERT INTO `meeting_rooms` VALUES ('r_004', 'u_004', 'Ruang Mandalika', 15, '2026-04-27 09:35:25.630', '2026-04-27 09:35:25.630');
INSERT INTO `meeting_rooms` VALUES ('r_005', 'u_005', 'Ruang Komodo', 20, '2026-04-27 09:35:25.630', '2026-04-27 09:35:25.630');
INSERT INTO `meeting_rooms` VALUES ('r_006', 'u_002', 'Contoh', 18, '2026-04-27 09:36:17.352', '2026-04-27 09:36:17.352');

-- ----------------------------
-- Table structure for units
-- ----------------------------
DROP TABLE IF EXISTS `units`;
CREATE TABLE `units`  (
  `id` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of units
-- ----------------------------
INSERT INTO `units` VALUES ('u_001', 'UNIT KEUANGAN', '2026-04-27 09:35:25.625', '2026-04-27 09:35:25.625');
INSERT INTO `units` VALUES ('u_002', 'UNIT SDM', '2026-04-27 09:35:25.625', '2026-04-27 09:35:25.625');
INSERT INTO `units` VALUES ('u_003', 'UNIT OPERASIONAL', '2026-04-27 09:35:25.625', '2026-04-27 09:35:25.625');
INSERT INTO `units` VALUES ('u_004', 'UNIT IT', '2026-04-27 09:35:25.625', '2026-04-27 09:35:25.625');
INSERT INTO `units` VALUES ('u_005', 'UNIT PENGADAAN', '2026-04-27 09:35:25.625', '2026-04-27 09:35:25.625');

SET FOREIGN_KEY_CHECKS = 1;
