import { db } from "@/db";
import { reviews } from "@/db/schema";
import { addReview } from "@/app/actions";
import { asc } from "drizzle-orm";
import { MessageSquare, Plus, User, Award } from "lucide-react";
import { UniversalSelect } from "../_components/UniversalSelect";
import { ReviewsDnd } from "./ReviewsDnd";

export const revalidate = 0;

export default async function AdminReviewsPage() {
  const reviewsList = await db
    .select()
    .from(reviews)
    .orderBy(asc(reviews.sortOrder));

  const ratingOptions = [
    { value: 5, label: "★★★★★ (5 из 5)" },
    { value: 4, label: "★★★★☆ (4 из 5)" },
    { value: 3, label: "★★★☆☆ (3 из 5)" },
    { value: 2, label: "★★☆☆☆ (2 из 5)" },
    { value: 1, label: "★☆☆☆☆ (1 из 5)" },
  ];

  const active = reviewsList
    .filter((item) => item.isArchived === 0)
    .map((item) => ({
      id: item.id,
      authorName: item.authorName,
      authorRole: item.authorRole,
      text: item.text,
      rating: item.rating,
      sortOrder: item.sortOrder,
      isArchived: item.isArchived,
    }));

  const archived = reviewsList
    .filter((item) => item.isArchived === 1)
    .map((item) => ({
      id: item.id,
      authorName: item.authorName,
      authorRole: item.authorRole,
      text: item.text,
      rating: item.rating,
      sortOrder: item.sortOrder,
      isArchived: item.isArchived,
    }));

  return (
    <div className="w-full space-y-6 text-white selection:bg-[#1D71B8] selection:text-white">
      {/* Форма добавления нового отзыва */}
      <section className="bg-[#0d1317] p-6 md:p-8 rounded-[24px] border border-[#1a242c] shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-bold flex items-center gap-3 text-white">
            <span className="p-2 rounded-xl bg-[#151e24] border border-[#23303b] text-[#1D71B8] flex items-center justify-center">
              <MessageSquare className="w-5 h-5" />
            </span>
            Отзывы клиентов о сотрудничестве
          </h2>
          <p className="text-xs text-[#8c9ca7] mt-1">
            Добавляйте текстовые отзывы, выставляйте оценки и формируйте блок
            доверия для сайта.
          </p>
        </div>

        <form
          action={async (formData) => {
            "use server";
            await addReview(formData);
          }}
          className="space-y-4"
        >
          {/* Строка 1: Информация об авторе */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#151e24] p-4 rounded-xl border border-[#23303b] focus-within:border-[#1D71B8]">
              <label className="block text-[10px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <User className="w-3 h-3 text-[#1D71B8]" /> Имя автора / Клиента
              </label>
              <input
                type="text"
                name="authorName"
                placeholder="Константин"
                className="w-full text-base font-medium text-white bg-transparent outline-none"
                required
              />
            </div>

            <div className="bg-[#151e24] p-4 rounded-xl border border-[#23303b] focus-within:border-[#1D71B8]">
              <label className="block text-[10px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <Award className="w-3 h-3 text-[#1D71B8]" /> Должность /
                Компания
              </label>
              <input
                type="text"
                name="authorRole"
                placeholder="Директор ООО «Вектор»"
                className="w-full text-base font-medium text-white bg-transparent outline-none"
                required
              />
            </div>

            <UniversalSelect
              name="rating"
              label="Выставить оценку (Рейтинг)"
              options={ratingOptions}
              iconType="star"
              defaultValue={5}
            />
          </div>

          {/* Строка 2: Текст отзыва и крупная кнопка */}
          <div className="flex flex-col md:flex-row gap-4 items-stretch">
            <div className="bg-[#151e24] p-4 rounded-xl border border-[#23303b] focus-within:border-[#1D71B8] flex-1 w-full">
              <label className="block text-[10px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-1">
                Полный текст отзыва клиента
              </label>
              <input
                type="text"
                name="text"
                placeholder="Выражаем благодарность студии 3DWeb за качественную и быструю разработку..."
                className="w-full text-base font-medium text-white bg-transparent outline-none"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full md:w-auto bg-[#1D71B8] hover:bg-[#165c96] text-white text-base md:text-sm font-black py-4.5 md:py-3.5 px-8 rounded-xl flex items-center justify-center gap-2 cursor-pointer shrink-0 transition-colors shadow-md shadow-[#1D71B8]/10 self-stretch min-h-[56px] md:min-h-0"
            >
              <Plus className="w-5 h-5 md:w-4 md:h-4" /> Добавить отзыв
            </button>
          </div>
        </form>
      </section>

      {/* Вызов выделенной доски отзывов со всеми текстовыми полями */}
      <ReviewsDnd initialActive={active} initialArchived={archived} />
    </div>
  );
}
