import { db } from "@/db";
import { employees } from "@/db/schema";
import { addEmployee } from "@/app/actions";
import { asc } from "drizzle-orm";
import {
  Users,
  Plus,
  Briefcase,
  History,
  GraduationCap,
  ImagePlus,
} from "lucide-react";
import { EmployeesDnd } from "./EmployeesDnd";

export const revalidate = 0;

export default async function AdminEmployeesPage() {
  // Загружаем актуальный состав команды напрямую из базы SQLite
  const employeesList = await db
    .select()
    .from(employees)
    .orderBy(asc(employees.sortOrder));

  // Трансформируем null в undefined для 100% совпадения типов с EmployeesDnd
  const active = employeesList
    .filter((e) => e.isArchived === 0)
    .map((item) => ({
      id: item.id,
      lastName: item.lastName,
      firstName: item.firstName,
      specialization: item.specialization,
      experience: item.experience,
      education: item.education,
      imageUrl: item.imageUrl ?? undefined,
      sortOrder: item.sortOrder,
      isArchived: item.isArchived,
    }));

  const archived = employeesList
    .filter((e) => e.isArchived === 1)
    .map((item) => ({
      id: item.id,
      lastName: item.lastName,
      firstName: item.firstName,
      specialization: item.specialization,
      experience: item.experience,
      education: item.education,
      imageUrl: item.imageUrl ?? undefined,
      sortOrder: item.sortOrder,
      isArchived: item.isArchived,
    }));

  return (
    <div className="w-full space-y-6 text-white selection:bg-[#1D71B8] selection:text-white">
      {/* Форма добавления сотрудника в стиле Bento Grid */}
      <section className="bg-[#0d1317] p-6 md:p-8 rounded-[24px] border border-[#1a242c] shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-bold flex items-center gap-3 text-white">
            <span className="p-2 rounded-xl bg-[#151e24] border border-[#23303b] text-[#1D71B8] flex items-center justify-center">
              <Users className="w-5 h-5" />
            </span>
            Состав команды и специалисты
          </h2>
          <p className="text-xs text-[#8c9ca7] mt-1">
            Управляйте списком сотрудников, преподавателей или специалистов для
            отображения их карточек на сайте.
          </p>
        </div>

        <form
          action={async (formData) => {
            "use server";
            await addEmployee(formData);
          }}
          className="space-y-4"
        >
          {/* Строка 1: ФИО */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#151e24] p-4 rounded-xl border border-[#23303b] focus-within:border-[#1D71B8]">
              <label className="block text-[10px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-1">
                Фамилия
              </label>
              <input
                type="text"
                name="lastName"
                placeholder="Иванов"
                className="w-full text-base font-medium text-white bg-transparent outline-none"
                required
              />
            </div>
            <div className="bg-[#151e24] p-4 rounded-xl border border-[#23303b] focus-within:border-[#1D71B8]">
              <label className="block text-[10px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-1">
                Имя
              </label>
              <input
                type="text"
                name="firstName"
                placeholder="Иван"
                className="w-full text-base font-medium text-white bg-transparent outline-none"
                required
              />
            </div>
            <div className="bg-[#151e24] p-4 rounded-xl border border-[#23303b] focus-within:border-[#1D71B8]">
              <label className="block text-[10px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-1">
                Отчество (если есть)
              </label>
              <input
                type="text"
                name="middleName"
                placeholder="Иванович"
                className="w-full text-base font-medium text-white bg-transparent outline-none"
              />
            </div>
          </div>

          {/* Строка 2: Должность и Стаж */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#151e24] p-4 rounded-xl border border-[#23303b] focus-within:border-[#1D71B8]">
              <label className="block text-[10px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <Briefcase className="w-3 h-3 text-[#1D71B8]" /> Специализация /
                Должность
              </label>
              <input
                type="text"
                name="specialization"
                placeholder="Например: Lead Fullstack Developer, Преподаватель дизайна"
                className="w-full text-base font-medium text-white bg-transparent outline-none"
                required
              />
            </div>
            <div className="bg-[#151e24] p-4 rounded-xl border border-[#23303b] focus-within:border-[#1D71B8]">
              <label className="block text-[10px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <History className="w-3 h-3 text-[#1D71B8]" /> Опыт работы /
                Стаж
              </label>
              <input
                type="text"
                name="experience"
                placeholder="Например: Более 6 лет, Опыт в e-commerce"
                className="w-full text-base font-medium text-white bg-transparent outline-none"
                required
              />
            </div>
          </div>

          {/* Строка 3: Описание, Выбор Фото и Выровненная Кнопка */}
          <div className="flex flex-col md:flex-row gap-4 items-stretch">
            <div className="bg-[#151e24] p-4 rounded-xl border border-[#23303b] focus-within:border-[#1D71B8] flex-1 w-full">
              <label className="block text-[10px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <GraduationCap className="w-3 h-3 text-[#1D71B8]" /> Образование
                / Сертификаты / Описание
              </label>
              <input
                type="text"
                name="education"
                placeholder="Высшее профильное МГТУ им. Баумана, эксперт в Next.js..."
                className="w-full text-base font-medium text-white bg-transparent outline-none"
                required
              />
            </div>

            <div className="p-2 bg-[#151e24] rounded-xl border border-[#23303b] flex items-center justify-center min-h-[58px] md:w-52 focus-within:border-[#1D71B8] shrink-0">
              <label className="w-full text-center text-xs font-bold text-[#8c9ca7] hover:text-white transition-colors cursor-pointer block py-2.5 flex items-center justify-center gap-1.5">
                <ImagePlus className="w-4 h-4 text-[#1D71B8]" />
                <span>Загрузить фото</span>
                <input
                  type="file"
                  name="image"
                  accept="image/*"
                  className="hidden"
                />
              </label>
            </div>

            <button
              type="submit"
              className="w-full md:w-auto bg-[#1D71B8] hover:bg-[#165c96] text-white text-base md:text-sm font-black py-4.5 md:py-3.5 px-6 rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shrink-0 shadow-md shadow-[#1D71B8]/10 self-stretch min-h-[56px] md:min-h-0"
            >
              <Plus className="w-5 h-5 md:w-4 md:h-4" /> Добавить специалиста
            </button>
          </div>
        </form>
      </section>

      {/* Вызов доски со 100% заполнением всех полей и демонстрацией */}
      <EmployeesDnd initialActive={active} initialArchived={archived} />
    </div>
  );
}
