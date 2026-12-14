"use server";

import { db } from "@/db";
import {
  siteSettings,
  siteExtensions,
  serviceCategories,
  services,
  employees,
  reviews,
  faq,
  documents,
  gallery,
} from "@/db/schema";
import { eq } from "drizzle-orm";
import { saveImage } from "@/lib/upload";
import { revalidatePath } from "next/cache";

// Карта таблиц для работы универсальных методов
const tables: Record<string, any> = {
  categories: serviceCategories,
  services,
  employees,
  reviews,
  faq,
  documents,
  gallery,
  extensions: siteExtensions,
};

/* ==========================================================================
   1. УНИВЕРСАЛЬНЫЙ СЕРВЕРНЫЙ ДВИЖОК (DRAG & DROP / АРХИВ / inline-РЕДАКТИРОВАНИЕ)
   ========================================================================== */

// Массовое обновление порядка сортировки элементов после перетаскивания
export async function updateEntityOrder(
  type: string,
  items: { id: number; sortOrder: number }[],
) {
  const targetTable = tables[type];
  if (!targetTable) throw new Error(`Неизвестный тип таблицы: ${type}`);

  for (const item of items) {
    await db
      .update(targetTable)
      .set({ sortOrder: item.sortOrder })
      .where(eq(targetTable.id, item.id));
  }
  revalidatePath("/");
  return { success: true };
}

// Изменение статуса элемента (активация, отправка в архив или полное удаление)
export async function changeEntityStatus(
  type: string,
  id: number,
  action: "active" | "archive" | "delete",
) {
  const targetTable = tables[type];
  if (!targetTable) throw new Error(`Неизвестный тип таблицы: ${type}`);

  if (action === "delete") {
    await db.delete(targetTable).where(eq(targetTable.id, id));
  } else if (action === "archive") {
    await db
      .update(targetTable)
      .set({ isArchived: 1 })
      .where(eq(targetTable.id, id));
  } else if (action === "active") {
    await db
      .update(targetTable)
      .set({ isArchived: 0 })
      .where(eq(targetTable.id, id));
  }

  revalidatePath("/");
  return { success: true };
}

// Быстрое inline-обновление текстовых полей любого элемента прямо на доске
export async function updateEntityFields(
  type: string,
  id: number,
  fields: Record<string, any>,
) {
  const targetTable = tables[type];
  if (!targetTable) throw new Error(`Неизвестный тип таблицы: ${type}`);

  await db.update(targetTable).set(fields).where(eq(targetTable.id, id));

  revalidatePath("/");
  return { success: true };
}

/* ==========================================================================
   2. КОНТАКТЫ (KEY-VALUE НАСТРОЙКИ) И СВОБОДНАЯ КАТЕГОРИЯ РАСШИРЕНИЙ
   ========================================================================== */

// Обновление фиксированных контактов и текстов
export async function updateSettings(formData: FormData) {
  const rawData = Object.fromEntries(formData.entries());
  for (const [key, value] of Object.entries(rawData)) {
    if (typeof value === "string") {
      await db
        .insert(siteSettings)
        .values({ key, value })
        .onConflictDoUpdate({ target: siteSettings.key, set: { value } });
    }
  }
  revalidatePath("/");
  return { success: true };
}

// Добавление кастомного расширения в свободную категорию
export async function addExtension(formData: FormData) {
  const key = formData.get("key") as string;
  const value = formData.get("value") as string;
  const description = formData.get("description") as string;
  const sortOrder = Number(formData.get("sortOrder") || 0);

  await db.insert(siteExtensions).values({
    key,
    value,
    description,
    sortOrder,
    isArchived: 0,
  });

  revalidatePath("/");
  return { success: true };
}

/* ==========================================================================
   3. ФУНКЦИИ ДОБАВЛЕНИЯ НОВЫХ ЗАПИСЕЙ ДЛЯ ВСЕХ КАТЕГОРИЙ КОНТЕНТА
   ========================================================================== */

// Добавление категории услуг
export async function addCategory(formData: FormData) {
  const name = formData.get("name") as string;
  const sortOrder = Number(formData.get("sortOrder") || 0);

  await db.insert(serviceCategories).values({
    name,
    sortOrder,
    isArchived: 0,
  });
  revalidatePath("/");
  return { success: true };
}

// Добавление услуги с загрузкой обложки
export async function addService(formData: FormData) {
  const imageFile = formData.get("image") as File;
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const price = formData.get("price") as string;
  const sortOrder = Number(formData.get("sortOrder") || 0);

  // --- Серверная валидация категории ---
  // Клиентская проверка через UniversalSelect защищает UI,
  // но её можно обойти (devtools/curl), поэтому дублируем на сервере.
  const categoryIdRaw = formData.get("categoryId");
  const categoryId = Number(categoryIdRaw);

  if (
    categoryIdRaw === null ||
    categoryIdRaw === "" ||
    Number.isNaN(categoryId) ||
    !Number.isInteger(categoryId) ||
    categoryId <= 0
  ) {
    throw new Error("Не выбрана категория услуги");
  }

  // Проверяем, что категория реально существует в БД,
  // иначе SQLite выбросит FOREIGN KEY constraint failed.
  const existingCategory = await db
    .select({ id: serviceCategories.id })
    .from(serviceCategories)
    .where(eq(serviceCategories.id, categoryId))
    .limit(1);

  if (existingCategory.length === 0) {
    throw new Error("Выбранная категория не найдена");
  }
  // --- /Серверная валидация категории ---

  const imageUrl = await saveImage(imageFile);

  await db.insert(services).values({
    categoryId,
    title,
    description,
    price,
    imageUrl: imageUrl || undefined,
    sortOrder,
    isArchived: 0,
  });

  revalidatePath("/");
  return { success: true };
}

// Добавление сотрудника с загрузкой фотографии
export async function addEmployee(formData: FormData) {
  const imageFile = formData.get("image") as File;
  const lastName = formData.get("lastName") as string;
  const firstName = formData.get("firstName") as string;
  const middleName = (formData.get("middleName") as string) || null;
  const specialization = formData.get("specialization") as string;
  const experience = formData.get("experience") as string;
  const education = formData.get("education") as string;
  const sortOrder = Number(formData.get("sortOrder") || 0);

  const imageUrl = await saveImage(imageFile);

  await db.insert(employees).values({
    lastName,
    firstName,
    middleName,
    specialization,
    experience,
    education,
    imageUrl: imageUrl || undefined,
    sortOrder,
    isArchived: 0,
  });

  revalidatePath("/");
  return { success: true };
}

// Добавление отзыва клиента с поддержкой аватарок
export async function addReview(formData: FormData) {
  const avatarFile = formData.get("avatar") as File;
  const authorName = formData.get("authorName") as string;
  const authorRole = formData.get("authorRole") as string;
  const text = formData.get("text") as string;
  const rating = Number(formData.get("rating") || 5);
  const sortOrder = Number(formData.get("sortOrder") || 0);

  const avatarUrl = await saveImage(avatarFile);

  await db.insert(reviews).values({
    authorName,
    authorRole,
    text,
    rating,
    avatarUrl: avatarUrl || undefined,
    sortOrder,
    isArchived: 0,
  });

  revalidatePath("/");
  return { success: true };
}

// Добавление вопроса и ответа в FAQ
export async function addFaq(formData: FormData) {
  const question = formData.get("question") as string;
  const answer = formData.get("answer") as string;
  const sortOrder = Number(formData.get("sortOrder") || 0);

  await db.insert(faq).values({
    question,
    answer,
    sortOrder,
    isArchived: 0,
  });

  revalidatePath("/");
  return { success: true };
}

// Добавление официального документа (PDF или изображение)
export async function addDocument(formData: FormData) {
  const file = formData.get("file") as File;
  const title = formData.get("title") as string;
  const sortOrder = Number(formData.get("sortOrder") || 0);

  const fileUrl = await saveImage(file);
  if (!fileUrl) throw new Error("Файл документа обязателен для загрузки");

  await db.insert(documents).values({
    title,
    fileUrl,
    sortOrder,
    isArchived: 0,
  });

  revalidatePath("/");
  return { success: true };
}

// Добавление изображения в фотогалерею студии
export async function addGalleryItem(formData: FormData) {
  const imageFile = formData.get("image") as File;
  const title = ((formData.get("title") as string) || "").trim() || null;

  if (!imageFile || imageFile.size === 0) {
    throw new Error("Изображение обязательно для галереи");
  }

  const imageUrl = await saveImage(imageFile);
  if (!imageUrl) throw new Error("Не удалось сохранить изображение");

  // Считаем следующий sortOrder, чтобы новые фото вставали в конец списка,
  // а не липли все к нулю.
  const existing = await db
    .select({ sortOrder: gallery.sortOrder })
    .from(gallery);

  const nextOrder =
    existing.reduce((max, item) => Math.max(max, item.sortOrder ?? -1), -1) + 1;

  await db.insert(gallery).values({
    title,
    imageUrl,
    sortOrder: nextOrder,
    isArchived: 0,
  });

  revalidatePath("/");
  return { success: true };
}
