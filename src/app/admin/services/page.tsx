import { db } from "@/db";
import { serviceCategories, services } from "@/db/schema";
import { addService } from "@/app/actions";
import { asc } from "drizzle-orm";
import { Briefcase, Plus, CircleDollarSign, TextQuote } from "lucide-react";
import { DndDashboard } from "../_components/DndDashboard";
import { UniversalSelect } from "../_components/UniversalSelect";

export const revalidate = 0;

export default async function AdminServicesPage() {
  const [categoriesList, servicesList] = await Promise.all([
    db
      .select()
      .from(serviceCategories)
      .orderBy(asc(serviceCategories.sortOrder)),
    db.select().from(services).orderBy(asc(services.sortOrder)),
  ]);

  const categoryOptions = categoriesList.map((c) => ({
    value: c.id,
    label: c.name,
  }));

  const active = servicesList
    .filter((s) => s.isArchived === 0)
    .map((item) => ({
      id: item.id,
      title: item.title,
      price: item.price,
      description: item.description,
      categoryId: item.categoryId,
      sortOrder: item.sortOrder,
      isArchived: item.isArchived,
    })) as any[];

  const archived = servicesList
    .filter((s) => s.isArchived === 1)
    .map((item) => ({
      id: item.id,
      title: item.title,
      price: item.price,
      description: item.description,
      categoryId: item.categoryId,
      sortOrder: item.sortOrder,
      isArchived: item.isArchived,
    })) as any[];

  return (
    <div className="w-full space-y-6 text-white selection:bg-[#1D71B8] selection:text-white">
      <section className="bg-[#0d1317] p-6 md:p-8 rounded-[24px] border border-[#1a242c] shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-bold flex items-center gap-3 text-white">
            <span className="p-2 rounded-xl bg-[#151e24] border border-[#23303b] text-[#1D71B8] flex items-center justify-center">
              <Briefcase className="w-5 h-5" />
            </span>
            Услуги и цены компании
          </h2>
          <p className="text-xs text-[#8c9ca7] mt-1">
            Создавайте карточки услуг, привязывайте их к категориям и
            выставляйте стоимость разработки.
          </p>
        </div>

        <form
          action={async (formData) => {
            "use server";
            await addService(formData);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <UniversalSelect
              name="categoryId"
              label="Родительская Категория"
              placeholder="Выберите группу..."
              options={categoryOptions}
              iconType="layers"
            />

            <div className="bg-[#151e24] p-4 rounded-xl border border-[#23303b] focus-within:border-[#1D71B8]">
              <label className="block text-[10px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-1">
                Название услуги
              </label>
              <input
                type="text"
                name="title"
                placeholder="Например: Интернет-магазин"
                className="w-full text-base font-medium text-white placeholder-[#455561] bg-transparent outline-none"
                required
              />
            </div>

            <div className="bg-[#151e24] p-4 rounded-xl border border-[#23303b] focus-within:border-[#1D71B8]">
              <label className="block text-[10px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <CircleDollarSign className="w-3 h-3 text-[#1D71B8]" />{" "}
                Стоимость (строка)
              </label>
              <input
                type="text"
                name="price"
                placeholder="от 45 000 ₽"
                className="w-full text-base font-medium text-white placeholder-[#455561] bg-transparent outline-none"
                required
              />
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-4 items-stretch">
            <div className="bg-[#151e24] p-4 rounded-xl border border-[#23303b] focus-within:border-[#1D71B8] flex-1 w-full">
              <label className="block text-[10px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-1">
                Краткое описание преимуществ услуги
              </label>
              <input
                type="text"
                name="description"
                placeholder="Разработка под ключ, адаптивный дизайн, интеграция CRM систем..."
                className="w-full text-base font-medium text-white bg-transparent outline-none"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full md:w-auto bg-[#1D71B8] hover:bg-[#165c96] text-white text-base md:text-sm font-black py-4.5 md:py-3.5 px-6 rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shrink-0 shadow-md shadow-[#1D71B8]/10 self-stretch min-h-[56px] md:min-h-0"
            >
              <Plus className="w-5 h-5 md:w-4 md:h-4" /> Добавить услугу
            </button>
          </div>
        </form>
      </section>

      <div className="[&>div>div:last-child]:grid [&>div>div:last-child]:grid-cols-1 [&>div>div:last-child]:md:grid-cols-2 [&>div>div:last-child]:gap-4 [&>div>div:last-child]:items-stretch [&>div>div:last-child>div]:h-full [&>div>div:last-child>div]:min-h-0 [&>div>div:last-child>div]:flex [&>div>div:last-child>div]:flex-col [&>div>div:last-child>div]:justify-between">
        <DndDashboard
          type="services"
          initialActive={active}
          initialArchived={archived}
        />
      </div>
    </div>
  );
}
