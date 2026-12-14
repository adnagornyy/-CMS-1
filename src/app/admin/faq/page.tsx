import { db } from "@/db";
import { faq } from "@/db/schema";
import { addFaq } from "@/app/actions";
import { asc } from "drizzle-orm";
import { HelpCircle, Plus, HelpCircleIcon } from "lucide-react";
import { DndDashboard } from "../_components/DndDashboard";

export const revalidate = 0;

export default async function AdminFaqPage() {
  // Вытягиваем базу знаний из SQLite, отсортированную по индексу sortOrder
  const faqList = await db.select().from(faq).orderBy(asc(faq.sortOrder));

  // Очищаем объекты от лишних полей БД и принудительно приводим к any[] для совместимости типов
  const active = faqList
    .filter((item) => item.isArchived === 0)
    .map((item) => ({
      id: item.id,
      question: item.question,
      answer: item.answer,
      sortOrder: item.sortOrder,
      isArchived: item.isArchived,
    })) as any[];

  const archived = faqList
    .filter((item) => item.isArchived === 1)
    .map((item) => ({
      id: item.id,
      question: item.question,
      answer: item.answer,
      sortOrder: item.sortOrder,
      isArchived: item.isArchived,
    })) as any[];

  return (
    <div className="w-full space-y-6 text-white selection:bg-[#1D71B8] selection:text-white">
      {/* Форма добавления нового вопроса в FAQ */}
      <section className="bg-[#0d1317] p-6 md:p-8 rounded-[24px] border border-[#1a242c] shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-bold flex items-center gap-3 text-white">
            <span className="p-2 rounded-xl bg-[#151e24] border border-[#23303b] text-[#1D71B8] flex items-center justify-center">
              <HelpCircle className="w-5 h-5" />
            </span>
            База знаний (FAQ)
          </h2>
          <p className="text-xs text-[#8c9ca7] mt-1">
            Добавляйте часто задаваемые вопросы и развернутые ответы для
            раскрывающихся аккордеонов на сайте.
          </p>
        </div>

        <form
          action={async (formData) => {
            "use server";
            await addFaq(formData);
          }}
          className="space-y-4"
        >
          {/* Сетка для ввода вопроса и ответа */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#151e24] p-4 rounded-xl border border-[#23303b] focus-within:border-[#1D71B8]">
              <label className="block text-[10px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <HelpCircleIcon className="w-3 h-3 text-[#1D71B8]" /> Текст
                вопроса
              </label>
              <input
                type="text"
                name="question"
                placeholder="Можно ли заказать дизайн отдельно?"
                className="w-full text-base font-medium text-white placeholder-[#455561] bg-transparent outline-none"
                required
              />
            </div>

            <div className="bg-[#151e24] p-4 rounded-xl border border-[#23303b] focus-within:border-[#1D71B8]">
              <label className="block text-[10px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-1">
                Развернутый ответ для клиента
              </label>
              <input
                type="text"
                name="answer"
                placeholder="Да, конечно, мы можем разработать индивидуальный макет в Figma..."
                className="w-full text-base font-medium text-white placeholder-[#455561] bg-transparent outline-none"
                required
              />
            </div>
          </div>

          {/* Строка с кнопкой, выровненной по высоте Bento-ячейки */}
          <div className="flex justify-end">
            <button
              type="submit"
              className="w-full md:w-auto bg-[#1D71B8] hover:bg-[#165c96] text-white text-base md:text-sm font-black py-4.5 md:py-3.5 px-6 rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-[#1D71B8]/10 min-h-[56px] md:min-h-0"
            >
              <Plus className="w-5 h-5 md:w-4 md:h-4" /> Добавить в FAQ
            </button>
          </div>
        </form>
      </section>

      {/* Инъекция стилей для идеального Bento-выравнивания нижних блоков Архива и Мусорки */}
      <div className="[&>div>div:last-child]:grid [&>div>div:last-child]:grid-cols-1 [&>div>div:last-child]:md:grid-cols-2 [&>div>div:last-child]:gap-4 [&>div>div:last-child]:items-stretch [&>div>div:last-child>div]:h-full [&>div>div:last-child>div]:min-h-0 [&>div>div:last-child>div]:flex [&>div>div:last-child>div]:flex-col [&>div>div:last-child>div]:justify-between">
        <DndDashboard
          type="faq"
          initialActive={active}
          initialArchived={archived}
        />
      </div>
    </div>
  );
}
