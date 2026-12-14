import { db } from "@/db";
import {
  serviceCategories,
  services,
  employees,
  reviews,
  faq,
  documents,
  gallery,
  siteSettings,
  siteExtensions,
} from "@/db/schema";
import { sql } from "drizzle-orm";
import Link from "next/link";
import {
  FolderTree,
  Briefcase,
  Users,
  MessageSquare,
  HelpCircle,
  FileText,
  Image,
  Phone,
  TextQuote,
  Sliders,
  Database,
  ArrowUpRight,
} from "lucide-react";

export const revalidate = 0;

export default async function AdminDashboardPage() {
  // Безопасно запрашиваем количество записей для всех разделов через один блок Promise
  const [
    categoriesCount,
    servicesCount,
    employeesCount,
    reviewsCount,
    faqCount,
    documentsCount,
    galleryCount,
    settingsCount,
    extensionsCount,
  ] = await Promise.all([
    db
      .select({ count: sql<number>`count(*)` })
      .from(serviceCategories)
      .then((res) => res[0]?.count || 0),
    db
      .select({ count: sql<number>`count(*)` })
      .from(services)
      .then((res) => res[0]?.count || 0),
    db
      .select({ count: sql<number>`count(*)` })
      .from(employees)
      .then((res) => res[0]?.count || 0),
    db
      .select({ count: sql<number>`count(*)` })
      .from(reviews)
      .then((res) => res[0]?.count || 0),
    db
      .select({ count: sql<number>`count(*)` })
      .from(faq)
      .then((res) => res[0]?.count || 0),
    db
      .select({ count: sql<number>`count(*)` })
      .from(documents)
      .then((res) => res[0]?.count || 0),
    db
      .select({ count: sql<number>`count(*)` })
      .from(gallery)
      .then((res) => res[0]?.count || 0),
    db
      .select({ count: sql<number>`count(*)` })
      .from(siteSettings)
      .then((res) => res[0]?.count || 0),
    db
      .select({ count: sql<number>`count(*)` })
      .from(siteExtensions)
      .then((res) => res[0]?.count || 0),
  ]);

  // Массив из 10 элементов, строго соответствующий нашему новому боковому меню
  const cmsComponents = [
    {
      href: "/admin/contacts",
      label: "Контакты и адреса",
      count: settingsCount > 0 ? "Отредактировано" : "Настроить",
      icon: Phone,
      color: "text-emerald-500 bg-emerald-500/10",
    },
    {
      href: "/admin/texts",
      label: "Тексты сайта",
      count: "Hero-блок",
      icon: TextQuote,
      color: "text-indigo-500 bg-indigo-500/10",
    },
    {
      href: "/admin/extensions",
      label: "Другое / Свободные",
      count: extensionsCount,
      icon: Sliders,
      color: "text-amber-500 bg-amber-500/10",
    },
    {
      href: "/admin/categories",
      label: "Категории услуг",
      count: categoriesCount,
      icon: FolderTree,
      color: "text-[#1D71B8] bg-[#1D71B8]/10",
    },
    {
      href: "/admin/services",
      label: "Услуги компании",
      count: servicesCount,
      icon: Briefcase,
      color: "text-cyan-500 bg-cyan-500/10",
    },
    {
      href: "/admin/employees",
      label: "Наша команда",
      count: employeesCount,
      icon: Users,
      color: "text-violet-500 bg-violet-500/10",
    },
    {
      href: "/admin/reviews",
      label: "Отзывы клиентов",
      count: reviewsCount,
      icon: MessageSquare,
      color: "text-rose-500 bg-rose-500/10",
    },
    {
      href: "/admin/faq",
      label: "Вопросы и ответы",
      count: faqCount,
      icon: HelpCircle,
      color: "text-purple-500 bg-purple-500/10",
    },
    {
      href: "/admin/documents",
      label: "Документы",
      icon: FileText,
      count: documentsCount,
      color: "text-sky-500 bg-sky-500/10",
    },
    {
      href: "/admin/gallery",
      label: "Фотогалерея",
      icon: Image,
      count: galleryCount,
      color: "text-teal-500 bg-teal-500/10",
    },
  ];

  return (
    <div className="w-full space-y-8 text-white selection:bg-[#1D71B8] selection:text-white">
      {/* ПРИВЕТСТВЕННАЯ ВЕРХНЯЯ СТРОКА */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <div className="lg:col-span-2 bg-[#0d1317] p-6 md:p-8 rounded-[24px] border border-[#1a242c] flex flex-col justify-center">
          <h1 className="text-xl md:text-2xl font-black text-white tracking-tight">
            Приветствуем в панели управления!
          </h1>
          <p className="text-sm text-[#8c9ca7] mt-2 leading-relaxed">
            Здесь ваши клиенты могут полностью контролировать контент своего
            сайта: изменять цены, добавлять услуги, управлять составом команды,
            настраивать свободные параметры и редактировать базу знаний.
          </p>
        </div>

        <div className="bg-[#0d1317] p-6 rounded-[24px] border border-[#1a242c] flex flex-col justify-between min-h-[140px]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#8c9ca7] uppercase tracking-wider flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-[#10b981]" /> База данных
            </span>
            <span className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse" />
          </div>
          <div>
            <h3 className="text-2xl font-black text-white tracking-tight font-mono">
              SQLite
            </h3>
            <p className="text-[11px] text-[#455561] mt-0.5">
              Подключение стабильно. Ошибок синхронизации нет.
            </p>
          </div>
        </div>
      </div>

      {/* АДАПТИВНАЯ СЕТКА ВСЕХ РАЗДЕЛОВ (10 Bento карточек) */}
      <div className="space-y-4">
        <h2 className="text-xs font-bold text-[#8c9ca7] uppercase tracking-wider pl-1">
          Компоненты вашей CMS-системы
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {cmsComponents.map((component) => {
            const Icon = component.icon;
            return (
              <Link
                key={component.href}
                href={component.href}
                className="bg-[#0d1317] p-5 rounded-[20px] border border-[#1a242c] hover:border-[#1D71B8] transition-all flex flex-col justify-between min-h-[130px] group shadow-sm select-none"
              >
                <div className="flex items-start justify-between w-full">
                  <div
                    className={`p-2.5 rounded-xl border border-transparent ${component.color} flex items-center justify-center`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#455561] group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>

                <div className="mt-4">
                  <span className="text-[20px] font-black font-mono text-white tracking-tight block leading-none">
                    {component.count}
                  </span>
                  <span className="text-xs font-bold text-[#8c9ca7] mt-1.5 block group-hover:text-white transition-colors">
                    {component.label}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
