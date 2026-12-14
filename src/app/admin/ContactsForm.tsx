"use client";

import { updateSettings } from "@/app/actions";
import { motion } from "framer-motion";
import { Save, LayoutGrid, Phone, MapPin } from "lucide-react";

export function ContactsForm({
  initialSettings,
}: {
  initialSettings: Record<string, string>;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="bg-[#0d1317] text-white p-6 md:p-8 rounded-[24px] shadow-[0_10px_30px_rgba(13,19,23,0.08)] border border-[#1a242c]"
    >
      {/* Заголовок карточки в Bento стиле */}
      <div className="mb-8">
        <h2 className="text-xl md:text-2xl font-bold mb-2 flex items-center gap-3 text-white">
          <span className="p-2 rounded-xl bg-[#151e24] border border-[#23303b] text-[#1D71B8]">
            <LayoutGrid className="w-5 h-5" />
          </span>
          Контакты и текстовые блоки
        </h2>
        <p className="text-sm text-[#8c9ca7]">
          Управление глобальной информацией и текстами на посадочных страницах
        </p>
      </div>

      <form
        action={async (formData) => {
          await updateSettings(formData);
          window.location.reload();
        }}
        className="space-y-6"
      >
        {/* Крупный блок: Главный заголовок */}
        <div className="bg-[#151e24] p-5 rounded-2xl border border-[#23303b] transition-all focus-within:border-[#1D71B8]">
          <label className="block text-[11px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-2">
            Главный заголовок сайта (Hero)
          </label>
          <input
            type="text"
            name="heroTitle"
            defaultValue={initialSettings.heroTitle || ""}
            className="w-full text-base md:text-lg font-medium text-white placeholder-[#455561] bg-transparent outline-none"
            placeholder="Цифровые продукты для бизнеса"
            required
          />
        </div>

        {/* Сетка для инпутов (Адаптивная: 1 колонка на моб, 2 на десктопе) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Инпут: Телефон */}
          <div className="bg-[#151e24] p-5 rounded-2xl border border-[#23303b] transition-all focus-within:border-[#1D71B8] flex gap-4 items-start">
            <span className="mt-1 text-[#8c9ca7] shrink-0">
              <Phone className="w-4 h-4" />
            </span>
            <div className="w-full">
              <label className="block text-[11px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-1">
                Телефон для хедера
              </label>
              <input
                type="text"
                name="phone"
                defaultValue={initialSettings.phone || ""}
                className="w-full text-sm font-medium text-white placeholder-[#455561] bg-transparent outline-none"
                placeholder="+7 (999) 000-00-00"
                required
              />
            </div>
          </div>

          {/* Инпут: Адрес */}
          <div className="bg-[#151e24] p-5 rounded-2xl border border-[#23303b] transition-all focus-within:border-[#1D71B8] flex gap-4 items-start">
            <span className="mt-1 text-[#8c9ca7] shrink-0">
              <MapPin className="w-4 h-4" />
            </span>
            <div className="w-full">
              <label className="block text-[11px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-1">
                Адрес организации
              </label>
              <input
                type="text"
                name="address"
                defaultValue={initialSettings.address || ""}
                className="w-full text-sm font-medium text-white placeholder-[#455561] bg-transparent outline-none"
                placeholder="г. Москва, ул. Ленина, д. 12"
                required
              />
            </div>
          </div>
        </div>

        {/* Нижняя панель действий */}
        <div className="pt-4 border-t border-[#1a242c] flex justify-end">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="w-full md:w-auto bg-[#1D71B8] hover:bg-[#165c96] text-white text-sm font-bold px-6 py-3.5 rounded-xl transition-colors shadow-[0_4px_20px_rgba(29,113,184,0.15)] flex items-center justify-center gap-2 cursor-pointer min-h-[56px] md:min-h-0"
          >
            <Save className="w-4 h-4" />
            Сохранить контакты
          </motion.button>
        </div>
      </form>
    </motion.section>
  );
}
