import { z } from "zod";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // Увеличим до 10MB под PDF-документы
const ALLOWED_FILE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];

const fileSchema = z
  .any()
  .refine(
    (file) => !file || file.size <= MAX_FILE_SIZE,
    "Максимальный размер файла — 10MB.",
  )
  .refine(
    (file) =>
      !file || file.type === "" || ALLOWED_FILE_TYPES.includes(file.type),
    "Допустимы только картинки (.jpg, .png, .webp) или документы (.pdf).",
  )
  .optional();

export const settingsSchema = z.record(
  z.string(),
  z.string().min(1, "Поле не может быть пустым"),
);

export const categorySchema = z.object({
  name: z.string().min(2, "Слишком короткое название"),
  sortOrder: z.coerce.number().int().default(0),
});

export const serviceSchema = z.object({
  categoryId: z.coerce.number().int(),
  title: z.string().min(2, "Укажите название услуги"),
  description: z.string().min(5, "Укажите подробное описание"),
  price: z.string().min(1, "Укажите цену"),
  image: fileSchema,
  sortOrder: z.coerce.number().int().default(0),
});

export const employeeSchema = z.object({
  lastName: z.string().min(1, "Введите фамилию"),
  firstName: z.string().min(1, "Введите имя"),
  middleName: z.string().optional(),
  specialization: z.string().min(2, "Укажите специализацию/предмет"),
  experience: z.string().min(1, "Укажите стаж работы"),
  education: z.string().min(5, "Укажите образование"),
  image: fileSchema,
  sortOrder: z.coerce.number().int().default(0),
});

export const reviewSchema = z.object({
  authorName: z.string().min(2, "Введите имя"),
  authorRole: z.string().min(2, "Введите роль/должность"),
  text: z.string().min(5, "Введите текст отзыва"),
  rating: z.coerce.number().int().min(1).max(5),
  avatar: fileSchema,
});

export const faqSchema = z.object({
  question: z.string().min(5, "Слишком короткий вопрос"),
  answer: z.string().min(5, "Введите развернутый ответ"),
  sortOrder: z.coerce.number().int().default(0),
});

export const documentSchema = z.object({
  title: z.string().min(2, "Укажите название документа"),
  file: fileSchema,
  sortOrder: z.coerce.number().int().default(0),
});

export const gallerySchema = z.object({
  title: z.string().optional(),
  image: fileSchema,
  sortOrder: z.coerce.number().int().default(0),
});
