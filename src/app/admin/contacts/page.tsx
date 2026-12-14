import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { updateSettings } from "@/app/actions";
import { Phone, Save, MapPin, Send, Mail, Map, Globe } from "lucide-react";

export const revalidate = 0;

export default async function AdminContactsPage() {
  // Вытягиваем текущие настройки из базы данных SQLite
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
      {/* Карточка управления контактами */}
      <section className="bg-[#0d1317] p-6 md:p-8 rounded-[24px] border border-[#1a242c] shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-bold flex items-center gap-3 text-white">
            <span className="p-2 rounded-xl bg-[#151e24] border border-[#23303b] text-[#1D71B8] flex items-center justify-center">
              <Phone className="w-5 h-5" />
            </span>
            Управление контактами и адресами
          </h2>
          <p className="text-xs text-[#8c9ca7] mt-1">
            Контактные данные, адреса филиалов и ссылки на карты автоматически
            обновятся на всех страницах сайта.
          </p>
        </div>

        <form
          action={async (formData) => {
            "use server";
            await updateSettings(formData);
          }}
          className="space-y-6"
        >
          {/* БЛОК 1: ТЕЛЕФОНЫ И ПОЧТА */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#8c9ca7] border-b border-[#1a242c] pb-2">
              Телефоны и связь
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-[#151e24] p-4 rounded-xl border border-[#23303b] focus-within:border-[#1D71B8]">
                <label className="block text-[10px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  Основной телефон
                </label>
                <input
                  type="text"
                  name="phone"
                  defaultValue={settings.phone || ""}
                  placeholder="+7 (495) 000-00-00"
                  className="w-full text-base font-medium text-white bg-transparent outline-none"
                  required
                />
              </div>

              <div className="bg-[#151e24] p-4 rounded-xl border border-[#23303b] focus-within:border-[#1D71B8]">
                <label className="block text-[10px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  Второй телефон{" "}
                  <span className="text-[9px] text-[#455561] font-normal lowercase pl-1">
                    (опционально)
                  </span>
                </label>
                <input
                  type="text"
                  name="phone2"
                  defaultValue={settings.phone2 || ""}
                  placeholder="+7 (999) 000-00-00"
                  className="w-full text-base font-medium text-white bg-transparent outline-none"
                />
              </div>

              <div className="bg-[#151e24] p-4 rounded-xl border border-[#23303b] focus-within:border-[#1D71B8]">
                <label className="block text-[10px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <Mail className="w-3 h-3 text-[#1D71B8]" /> Email адрес
                </label>
                <input
                  type="email"
                  name="email"
                  defaultValue={settings.email || ""}
                  placeholder="info@3dweb.studio"
                  className="w-full text-base font-medium text-white bg-transparent outline-none"
                  required
                />
              </div>
            </div>
          </div>

          {/* БЛОК 2: СОЦИАЛЬНЫЕ СЕТИ И КАРТЫ */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#8c9ca7] border-b border-[#1a242c] pb-2">
              Интеграции и соцсети
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-[#151e24] p-4 rounded-xl border border-[#23303b] focus-within:border-[#1D71B8]">
                <label className="block text-[10px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <Send className="w-3 h-3 text-[#1D71B8]" /> Ссылка на Telegram
                </label>
                <input
                  type="text"
                  name="telegram"
                  defaultValue={settings.telegram || ""}
                  placeholder="https://t.me"
                  className="w-full text-base font-medium text-white bg-transparent outline-none"
                />
              </div>

              <div className="bg-[#151e24] p-4 rounded-xl border border-[#23303b] focus-within:border-[#1D71B8]">
                <label className="block text-[10px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <Globe className="w-3 h-3 text-[#1D71B8]" /> Профиль ВКонтакте
                  (ВК)
                </label>
                <input
                  type="text"
                  name="vk"
                  defaultValue={settings.vk || ""}
                  placeholder="https://vk.com..."
                  className="w-full text-base font-medium text-white bg-transparent outline-none"
                />
              </div>

              <div className="bg-[#151e24] p-4 rounded-xl border border-[#23303b] focus-within:border-[#1D71B8]">
                <label className="block text-[10px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <Map className="w-3 h-3 text-[#1D71B8]" /> Ссылка на Карты
                  (Яндекс/Гугл/Макс)
                </label>
                <input
                  type="text"
                  name="mapsLink"
                  defaultValue={settings.mapsLink || ""}
                  placeholder="https://yandex.ru..."
                  className="w-full text-base font-medium text-white bg-transparent outline-none"
                />
              </div>
            </div>
          </div>

          {/* БЛОК 3: ФИЗИЧЕСКИЕ АДРЕСА */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#8c9ca7] border-b border-[#1a242c] pb-2">
              Адреса и офисы
            </h3>
            <div className="space-y-3">
              <div className="bg-[#151e24] p-4 rounded-xl border border-[#23303b] focus-within:border-[#1D71B8]">
                <label className="block text-[10px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <MapPin className="w-3 h-3 text-[#1D71B8]" /> Основной
                  физический адрес
                </label>
                <input
                  type="text"
                  name="address"
                  defaultValue={settings.address || ""}
                  placeholder="г. Москва, ул. Ленина, д. 10, офис 1"
                  className="w-full text-base font-medium text-white bg-transparent outline-none"
                  required
                />
              </div>

              <div className="bg-[#151e24] p-4 rounded-xl border border-[#23303b] focus-within:border-[#1D71B8]">
                <label className="block text-[10px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <MapPin className="w-3 h-3 text-[#1D71B8]" /> Второй адрес{" "}
                  <span className="text-[9px] text-[#455561] font-normal lowercase pl-1">
                    (опционально)
                  </span>
                </label>
                <input
                  type="text"
                  name="address2"
                  defaultValue={settings.address2 || ""}
                  placeholder="г. Санкт-Петербург, Невский проспект, д. 20"
                  className="w-full text-base font-medium text-white bg-transparent outline-none"
                />
              </div>

              <div className="bg-[#151e24] p-4 rounded-xl border border-[#23303b] focus-within:border-[#1D71B8]">
                <label className="block text-[10px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <MapPin className="w-3 h-3 text-[#1D71B8]" /> Третий адрес{" "}
                  <span className="text-[9px] text-[#455561] font-normal lowercase pl-1">
                    (опционально)
                  </span>
                </label>
                <input
                  type="text"
                  name="address3"
                  defaultValue={settings.address3 || ""}
                  placeholder="г. Новосибирск, ул. Красный Проспект, д. 5"
                  className="w-full text-base font-medium text-white bg-transparent outline-none"
                />
              </div>
            </div>
          </div>

          {/* Фиксированная кнопка сохранения */}
          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="w-full md:w-auto bg-[#1D71B8] hover:bg-[#165c96] text-white text-sm font-bold px-6 py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-[#1D71B8]/10 min-h-[56px] md:min-h-0"
            >
              <Save className="w-4 h-4" /> Сохранить все контакты
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
