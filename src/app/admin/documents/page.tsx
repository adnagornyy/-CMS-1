import { db } from "@/db";
import { documents } from "@/db/schema";
import { addDocument } from "@/app/actions";
import { asc } from "drizzle-orm";
import { FileText, Plus, Layers } from "lucide-react";
import { DndDashboard } from "../_components/DndDashboard";

export const revalidate = 0;

export default async function AdminDocumentsPage() {
  // Запрашиваем документы из базы SQLite, отсортированные по индексу sortOrder
  const documentsList = await db
    .select()
    .from(documents)
    .orderBy(asc(documents.sortOrder));

  const active = documentsList.filter((d) => d.isArchived === 0);
  const archived = documentsList.filter((d) => d.isArchived === 1);

  return (
    <div className="w-full space-y-6 text-white selection:bg-[#1D71B8] selection:text-white">
      {/* Форма добавления нового документа */}
      <section className="bg-[#0d1317] p-6 md:p-8 rounded-[24px] border border-[#1a242c] shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-bold flex items-center gap-3 text-white">
            <span className="p-2 rounded-xl bg-[#151e24] border border-[#23303b] text-[#1D71B8] flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </span>
            Официальные документы и лицензии
          </h2>
          <p className="text-xs text-[#8c9ca7] mt-1">
            Загружайте юридические документы, реквизиты, сертификаты или
            лицензии для отображения на сайте.
          </p>
        </div>

        <form
          action={async (formData) => {
            "use server";
            await addDocument(formData);
          }}
          className="flex flex-col md:flex-row gap-4 items-stretch"
        >
          {/* Текстовый инпут */}
          <div className="bg-[#151e24] p-4 rounded-xl border border-[#23303b] focus-within:border-[#1D71B8] flex-1 w-full">
            <label className="block text-[10px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <Layers className="w-3 h-3 text-[#1D71B8]" /> Название документа
            </label>
            <input
              type="text"
              name="title"
              placeholder="Например: Лицензия на образовательную деятельность, Политика конфиденциальности"
              className="w-full text-base font-medium text-white placeholder-[#455561] bg-transparent outline-none"
              required
            />
          </div>

          {/* Загрузка файла документа */}
          <div className="p-2 bg-[#151e24] rounded-xl border border-[#23303b] flex items-center justify-center min-h-[58px] md:w-56 focus-within:border-[#1D71B8]">
            <label className="w-full text-center text-xs font-bold text-[#8c9ca7] hover:text-white transition-colors cursor-pointer block py-2.5">
              <span>Выбрать PDF / Файл</span>
              <input
                type="file"
                name="file"
                accept="application/pdf,image/*"
                className="hidden"
                required
              />
            </label>
          </div>

          {/* Кнопка добавления, выровненная по высоте строки */}
          <button
            type="submit"
            className="w-full md:w-auto bg-[#1D71B8] hover:bg-[#165c96] text-white text-base md:text-sm font-black py-4.5 md:py-3.5 px-6 rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shrink-0 shadow-md shadow-[#1D71B8]/10 self-stretch min-h-[56px] md:min-h-0"
          >
            <Plus className="w-5 h-5 md:w-4 md:h-4" /> Добавить документ
          </button>
        </form>
      </section>

      {/* Инъекция стилей для идеального Bento-выравнивания нижних блоков Архива и Мусорки */}
      <div className="[&>div>div:last-child]:grid [&>div>div:last-child]:grid-cols-1 [&>div>div:last-child]:md:grid-cols-2 [&>div>div:last-child]:gap-4 [&>div>div:last-child]:items-stretch [&>div>div:last-child>div]:h-full [&>div>div:last-child>div]:min-h-0 [&>div>div:last-child>div]:flex [&>div>div:last-child>div]:flex-col [&>div>div:last-child>div]:justify-between">
        <DndDashboard
          type="documents"
          initialActive={active}
          initialArchived={archived}
        />
      </div>
    </div>
  );
}
