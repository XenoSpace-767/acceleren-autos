import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

/* ─── ENUMS ──────────────────────────────────────────────────────── */

export const userRoleEnum = pgEnum("user_role", [
  "customer",
  "staff",
  "admin",
]);

export const vehicleStatusEnum = pgEnum("vehicle_status", [
  "available",
  "reserved",
  "sold",
]);

export const vehicleConditionEnum = pgEnum("vehicle_condition", [
  "New",
  "Used",
  "Approved Used",
]);

export const fuelTypeEnum = pgEnum("fuel_type", [
  "Petrol",
  "Diesel",
  "Hybrid",
  "Electric",
]);

export const transmissionEnum = pgEnum("transmission", [
  "Manual",
  "Automatic",
]);

export const bodyTypeEnum = pgEnum("body_type", [
  "SUV",
  "Hatchback",
  "Saloon",
  "Coupe",
  "Estate",
  "Convertible",
  "Pickup",
]);

export const enquiryStatusEnum = pgEnum("enquiry_status", [
  "new",
  "contacted",
  "closed",
]);

export const testDriveStatusEnum = pgEnum("test_drive_status", [
  "pending",
  "confirmed",
  "completed",
  "cancelled",
]);

export const reservationStatusEnum = pgEnum("reservation_status", [
  "pending",
  "confirmed",
  "refunded",
  "cancelled",
]);

/* ─── TABLES ─────────────────────────────────────────────────────── */

/** 1. Users (Customers, Staff, Administrators) */
export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    phone: text("phone"),
    role: userRoleEnum("role").default("customer").notNull(),
    passwordHash: text("password_hash"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("users_role_idx").on(table.role),
  ],
);

/** 2. Vehicles (Core Showroom Inventory) */
export const vehicles = pgTable(
  "vehicles",
  {
    id: text("id").primaryKey(), // Allows string keys like 'veh_001' or UUID strings
    slug: text("slug").notNull().unique(),
    make: text("make").notNull(),
    model: text("model").notNull(),
    trim: text("trim").notNull(),
    year: integer("year").notNull(),
    price: integer("price").notNull(),
    mileage: integer("mileage").notNull(),
    fuel: fuelTypeEnum("fuel").notNull(),
    transmission: transmissionEnum("transmission").notNull(),
    bodyType: bodyTypeEnum("body_type").notNull(),
    color: text("color").notNull(),
    condition: vehicleConditionEnum("condition").notNull(),
    status: vehicleStatusEnum("status").default("available").notNull(),
    vin: text("vin"),
    description: text("description").notNull(),
    features: jsonb("features").$type<string[]>().default([]).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("vehicles_make_idx").on(table.make),
    index("vehicles_model_idx").on(table.model),
    index("vehicles_price_idx").on(table.price),
    index("vehicles_year_idx").on(table.year),
    index("vehicles_status_idx").on(table.status),
    index("vehicles_body_type_idx").on(table.bodyType),
    index("vehicles_fuel_idx").on(table.fuel),
  ],
);

/** 3. Vehicle Images (Gallery and Card Covers) */
export const vehicleImages = pgTable(
  "vehicle_images",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    vehicleId: text("vehicle_id")
      .notNull()
      .references(() => vehicles.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    order: integer("order").default(0).notNull(),
    isCover: boolean("is_cover").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("vehicle_images_vehicle_id_idx").on(table.vehicleId),
  ],
);

/** 4. Enquiries (Customer Inquiries / Leads) */
export const enquiries = pgTable(
  "enquiries",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    vehicleId: text("vehicle_id").references(() => vehicles.id, { onDelete: "set null" }),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone").notNull(),
    message: text("message").notNull(),
    source: text("source").default("web").notNull(),
    status: enquiryStatusEnum("status").default("new").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("enquiries_status_idx").on(table.status),
    index("enquiries_vehicle_id_idx").on(table.vehicleId),
  ],
);

/** 5. Test Drives (Bookings with anti-double-booking unique index) */
export const testDrives = pgTable(
  "test_drives",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    vehicleId: text("vehicle_id")
      .notNull()
      .references(() => vehicles.id, { onDelete: "cascade" }),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone").notNull(),
    date: text("date").notNull(), // format: YYYY-MM-DD
    timeSlot: text("time_slot").notNull(), // e.g. "10:30"
    notes: text("notes"),
    status: testDriveStatusEnum("status").default("pending").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    // Unique slot check prevents double-booking the same car at the same date & time
    uniqueIndex("test_drives_slot_idx").on(table.vehicleId, table.date, table.timeSlot),
    index("test_drives_date_idx").on(table.date),
    index("test_drives_status_idx").on(table.status),
  ],
);

/** 6. Favorites (Saved Vehicles per User) */
export const favorites = pgTable(
  "favorites",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    vehicleId: text("vehicle_id")
      .notNull()
      .references(() => vehicles.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.vehicleId] }),
  ],
);

/** 7. Reservations (Online Deposits & Payments) */
export const reservations = pgTable(
  "reservations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    vehicleId: text("vehicle_id")
      .notNull()
      .references(() => vehicles.id, { onDelete: "cascade" }),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    customerName: text("customer_name").notNull(),
    customerEmail: text("customer_email").notNull(),
    customerPhone: text("customer_phone").notNull(),
    amount: integer("amount").notNull(),
    provider: text("provider").default("paystack").notNull(),
    reference: text("reference").notNull().unique(),
    providerReference: text("provider_reference"),
    notes: text("notes"),
    status: reservationStatusEnum("status").default("pending").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("reservations_status_idx").on(table.status),
    index("reservations_vehicle_id_idx").on(table.vehicleId),
    index("reservations_customer_email_idx").on(table.customerEmail),
  ],
);

/** 8. Submissions (Retained for public forms & newsletter audit log) */
export const submissions = pgTable(
  "submissions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    reference: text("reference").notNull().unique(),
    kind: text("kind").notNull(),
    email: text("email").notNull(),
    payload: jsonb("payload").$type<Record<string, unknown>>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("submissions_kind_created_at_idx").on(table.kind, table.createdAt),
  ],
);

/* ─── RELATIONS ──────────────────────────────────────────────────── */

export const usersRelations = relations(users, ({ many }) => ({
  testDrives: many(testDrives),
  favorites: many(favorites),
  reservations: many(reservations),
}));

export const vehiclesRelations = relations(vehicles, ({ many }) => ({
  images: many(vehicleImages),
  enquiries: many(enquiries),
  testDrives: many(testDrives),
  favorites: many(favorites),
  reservations: many(reservations),
}));

export const vehicleImagesRelations = relations(vehicleImages, ({ one }) => ({
  vehicle: one(vehicles, {
    fields: [vehicleImages.vehicleId],
    references: [vehicles.id],
  }),
}));

export const enquiriesRelations = relations(enquiries, ({ one }) => ({
  vehicle: one(vehicles, {
    fields: [enquiries.vehicleId],
    references: [vehicles.id],
  }),
}));

export const testDrivesRelations = relations(testDrives, ({ one }) => ({
  vehicle: one(vehicles, {
    fields: [testDrives.vehicleId],
    references: [vehicles.id],
  }),
  user: one(users, {
    fields: [testDrives.userId],
    references: [users.id],
  }),
}));

export const favoritesRelations = relations(favorites, ({ one }) => ({
  user: one(users, {
    fields: [favorites.userId],
    references: [users.id],
  }),
  vehicle: one(vehicles, {
    fields: [favorites.vehicleId],
    references: [vehicles.id],
  }),
}));

export const reservationsRelations = relations(reservations, ({ one }) => ({
  vehicle: one(vehicles, {
    fields: [reservations.vehicleId],
    references: [vehicles.id],
  }),
  user: one(users, {
    fields: [reservations.userId],
    references: [users.id],
  }),
}));
