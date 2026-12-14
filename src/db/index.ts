import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import * as schema from "./schema";

// Создаем и открываем физический файл базы данных sqlite.db в корне проекта
const sqlite = new Database("sqlite.db");

export const db = drizzle(sqlite, { schema });
