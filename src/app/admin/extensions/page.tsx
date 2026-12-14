import { db } from "@/db";
import { siteExtensions } from "@/db/schema";
import { addExtension } from "@/app/actions";
import { asc } from "drizzle-orm";
import { Sliders, Plus, Code, ToggleLeft } from "lucide-react";
import { DndDashboard } from "../_components/DndDashboard";

export const revalidate = 0;

export default async function AdminExtensionsPage() {
  const allExt = await db
    .select()
    .from(siteExtensions)
    .orderBy(asc(siteExtensions.sortOrder));

  // Очищаем объекты от лишних полей БД и принудительно приводим к any[]
  const active = allExt
    .filter((e) => e.isArchived === 0)
    .map((item) => ({
      id: item.id,
      key: item.key,
      value: item.value,
      description: item.description ?? undefined,
      sortOrder: item.sortOrder,
      isArchived: item.isArchived,
    })) as any[];

  const archived = allExt
    .filter((e) => e.isArchived === 1)
    .map((item) => ({
      id: item.id,
      key: item.key,
      value: item.value,
      description: item.description ?? undefined,
      sortOrder: item.sortOrder,
      isArchived: item.isArchived,
    })) as any[];

  return (
    <div className="w-full space-y-6 text-white selection:bg-[#1D71B8] selection:text-white">
      {/* Карта создания Key-Value расширения */}
      <section className="bg-[#0d1317] p-6 md:p-8 rounded-[24px] border border-[#1a242c] shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-bold flex items-center gap-3 text-white">
            <span className="p-2 rounded-xl bg-[#151e24] border border-[#23303b] text-[#1D71B8] flex items-center justify-center">
              <Sliders className="w-5 h-5" />
            </span>
            Свободные расширения и параметры (Key-Value)
          </h2>
          <p className="text-xs text-[#8c9ca7] mt-1">
            Добавляйте любые кастомные параметры и настройки для интеграций
            сторонних виджетов или скриптов.
          </p>
        </div>

        <form
          action={async (formData) => {
            "use server";
            await addExtension(formData);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#151e24] p-4 rounded-xl border border-[#23303b] focus-within:border-[#1D71B8]">
              <label className="block text-[10px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <Code className="w-3 h-3 text-[#1D71B8]" /> Уникальный системный
                Ключ (Key)
              </label>
              <input
                type="text"
                name="key"
                placeholder="Пример: analytics_id"
                className="w-full text-base font-medium text-white bg-transparent outline-none font-mono"
                required
              />
            </div>

            <div className="bg-[#151e24] p-4 rounded-xl border border-[#23303b] focus-within:border-[#1D71B8]">
              <label className="block text-[10px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <ToggleLeft className="w-3 h-3 text-[#1D71B8]" /> Значение
                параметра (Value)
              </label>
              <input
                type="text"
                name="value"
                placeholder="Пример: UA-1994021-0"
                className="w-full text-base font-medium text-white bg-transparent outline-none"
                required
              />
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-4 items-stretch">
            <div className="bg-[#151e24] p-4 rounded-xl border border-[#23303b] focus-within:border-[#1D71B8] flex-1 w-full">
              <label className="block text-[10px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-1">
                Краткое описание назначения
              </label>
              <input
                type="text"
                name="description"
                placeholder="Идентификатор отслеживания для счетчика аналитики..."
                className="w-full text-base font-medium text-white bg-transparent outline-none"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full md:w-auto bg-[#1D71B8] hover:bg-[#165c96] text-white text-sm font-bold px-6 rounded-xl flex items-center justify-center gap-2 cursor-pointer shrink-0 transition-colors shadow-md shadow-[#1D71B8]/10 self-stretch min-h-[56px] md:min-h-0"
            >
              <Plus className="w-4 h-4" /> Добавить параметр
            </button>
          </div>
        </form>
      </section>

      {/* Инъекция стилей для идеального Bento-выравнивания нижних блоков Архива и Мусорки */}
      <div className="[&>div>div:last-child]:grid [&>div>div:last-child]:grid-cols-1 [&>div>div:last-child]:md:grid-cols-2 [&>div>div:last-child]:gap-4 [&>div>div:last-child]:items-stretch [&>div>div:last-child>div]:h-full [&>div>div:last-child>div]:min-h-0 [&>div>div:last-child>div]:flex [&>div>div:last-child>div]:flex-col [&>div>div:last-child>div]:justify-between">
        <DndDashboard
          type="extensions"
          initialActive={active}
          initialArchived={archived}
        />
      </div>
    </div>
  );
}
