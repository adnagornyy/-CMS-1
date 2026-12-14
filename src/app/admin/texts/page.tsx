import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { updateSettings } from "@/app/actions";
import { TextQuote, Save, Type, FileText } from "lucide-react";

export const revalidate = 0;

export default async function AdminTextsPage() {
  // Вытягиваем текущие текстовые настройки из базы данных SQLite
  const settingsData = await db.select().from(siteSettings);
  const settings = settingsData.reduce(
    (acc, item) => {
      acc[item.key] = item.value;
      return acc;
    },
    {} as Record<string, string>,
  );

  return (
    <div className="w-full space-y-6 text-white selection:bg-[#1D71B8] selection:text-white">
      {/* Карточка управления маркетинговыми текстами */}
      <section className="bg-[#0d1317] p-6 md:p-8 rounded-[24px] border border-[#1a242c] shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-bold flex items-center gap-3 text-white">
            <span className="p-2 rounded-xl bg-[#151e24] border border-[#23303b] text-[#1D71B8] flex items-center justify-center">
              <TextQuote className="w-5 h-5" />
            </span>
            Главные заголовки и тексты сайта
          </h2>
          <p className="text-xs text-[#8c9ca7] mt-1">
            Редактируйте уникальные торговые предложения, слоганы и призывы к
            действию для первого экрана.
          </p>
        </div>

        {/* Безопасное обёртывание Server Action под стандарты React 19 / Next.js 16 */}
        <form
          action={async (formData) => {
            "use server";
            await updateSettings(formData);
          }}
          className="space-y-4"
        >
          {/* Блок 1: Главный заголовок первого экрана */}
          <div className="bg-[#151e24] p-4 rounded-xl border border-[#23303b] focus-within:border-[#1D71B8] transition-colors">
            <label className="block text-[10px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <Type className="w-3 h-3 text-[#1D71B8]" /> Главный заголовок
              (Hero Title)
            </label>
            <input
              type="text"
              name="heroTitle"
              defaultValue={settings.heroTitle || ""}
              placeholder="Например: Цифровые продукты для вашего бизнеса"
              className="w-full text-base font-medium text-white bg-transparent outline-none"
            />
          </div>

          {/* Блок 2: Подзаголовок / Сделка первого экрана */}
          <div className="bg-[#151e24] p-4 rounded-xl border border-[#23303b] focus-within:border-[#1D71B8] transition-colors">
            <label className="block text-[10px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <FileText className="w-3 h-3 text-[#1D71B8]" /> Маркетинговый
              слоган / Описание под заголовком
            </label>
            <textarea
              name="heroSubtitle"
              defaultValue={settings.heroSubtitle || ""}
              placeholder="Например: Создаём сайты, интернет-витрины и цифровые решения, которые помогают бизнесу выглядеть сильнее."
              className="w-full text-base font-medium text-white bg-transparent outline-none min-h-[90px] resize-none pt-1 leading-relaxed"
            />
          </div>

          {/* Кнопка сохранения в правом углу */}
          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="w-full md:w-auto bg-[#1D71B8] hover:bg-[#165c96] text-white text-sm font-bold px-6 py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-[#1D71B8]/10 min-h-[56px] md:min-h-0"
            >
              <Save className="w-4 h-4" /> Сохранить тексты
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
