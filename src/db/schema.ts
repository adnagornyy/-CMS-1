import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

// ==========================================================================
// 1. КОНТАКТЫ И ОСНОВНЫЕ ТЕКСТЫ (Фиксированные Key-Value настройки)
// ==========================================================================
export const siteSettings = sqliteTable("site_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

// ==========================================================================
// 2. СВОБОДНАЯ КАТЕГОРИЯ ПАРАМЕТРОВ (Расширения сайта / Динамические Key-Value)
// ==========================================================================
export const siteExtensions = sqliteTable("site_extensions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  key: text("key").notNull().unique(),
  value: text("value").notNull(),
  description: text("description"),
  sortOrder: integer("sort_order").notNull().default(0),
  isArchived: integer("is_archived").notNull().default(0),
});

// ==========================================================================
// 3. КАТЕГОРИИ УСЛУГ
// ==========================================================================
export const serviceCategories = sqliteTable("service_categories", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  isArchived: integer("is_archived").notNull().default(0),
});

// ==========================================================================
// 4. УСЛУГИ КОМПАНИИ
// ==========================================================================
export const services = sqliteTable("services", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  categoryId: integer("category_id")
    .notNull()
    .references(() => serviceCategories.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").notNull(),
  price: text("price").notNull(),
  imageUrl: text("image_url"),
  sortOrder: integer("sort_order").notNull().default(0),
  isArchived: integer("is_archived").notNull().default(0),
});
// ==========================================================================
// 5. СОТРУДНИКИ / КОМАНДА / СПЕЦИАЛИСТЫ
// ==========================================================================
export const employees = sqliteTable("employees", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  lastName: text("last_name").notNull(),
  firstName: text("first_name").notNull(), // Было: text("firstName")
  middleName: text("middle_name"), // Было: text("middleName")
  specialization: text("specialization").notNull(),
  experience: text("experience").notNull(),
  education: text("education").notNull(),
  imageUrl: text("image_url"),
  sortOrder: integer("sort_order").notNull().default(0),
  isArchived: integer("is_archived").notNull().default(0),
});

// ==========================================================================
// 6. ОТЗЫВЫ КЛИЕНТОВ
// ==========================================================================
export const reviews = sqliteTable("reviews", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  authorName: text("author_name").notNull(),
  authorRole: text("author_role").notNull(),
  text: text("text").notNull(),
  avatarUrl: text("avatar_url"),
  rating: integer("rating").notNull().default(5),
  sortOrder: integer("sort_order").notNull().default(0),
  isArchived: integer("is_archived").notNull().default(0),
});

// ==========================================================================
// 7. ВОПРОСЫ И ОТВЕТЫ (FAQ)
// ==========================================================================
export const faq = sqliteTable("faq", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  isArchived: integer("is_archived").notNull().default(0),
});

// ==========================================================================
// 8. ОФИЦИАЛЬНЫЕ ДОКУМЕНТЫ / ЛИЦЕНЗИИ
// ==========================================================================
export const documents = sqliteTable("documents", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  fileUrl: text("file_url").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  isArchived: integer("is_archived").notNull().default(0),
});

// ==========================================================================
// 9. ФОТОГАЛЕРЕЯ / ПОРТФОЛИО ПРОЕКТОВ
// ==========================================================================
export const gallery = sqliteTable("gallery", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title"),
  imageUrl: text("image_url").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  isArchived: integer("is_archived").notNull().default(0),
});
