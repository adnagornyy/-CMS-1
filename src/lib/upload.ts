import { writeFile, mkdir } from "fs/promises";
import { join } from "path";

export async function saveImage(file: File | null): Promise<string | null> {
  if (!file || file.size === 0) return null;

  // Генерируем уникальное имя файла
  const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
  const extension = file.name.split(".").pop();
  const filename = `${uniqueSuffix}.${extension}`;

  const uploadDir = join(process.cwd(), "public", "uploads");

  // Создаем папку, если её нет
  await mkdir(uploadDir, { recursive: true });

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const path = join(uploadDir, filename);
  await writeFile(path, buffer);

  // Возвращаем путь, который запишем в БД и будем использовать в теге <img src="..." />
  return `/uploads/${filename}`;
}
