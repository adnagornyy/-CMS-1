"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Phone,
  TextQuote,
  Sliders,
  FolderTree,
  Briefcase,
  Users,
  MessageSquare,
  HelpCircle,
  FileText,
  Image,
  Menu,
  X,
  Globe,
  LayoutDashboard,
} from "lucide-react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Обновленный массив разделов меню под твои новые задачи
  const menuItems = [
    { href: "/admin", label: "Главная панель", icon: LayoutDashboard },
    { href: "/admin/contacts", label: "Контакты и адреса", icon: Phone },
    { href: "/admin/texts", label: "Тексты сайта", icon: TextQuote },
    {
      href: "/admin/extensions",
      label: "Другое / Свободные",
      icon: Sliders,
    },
    { href: "/admin/categories", label: "Категории услуг", icon: FolderTree },
    { href: "/admin/services", label: "Услуги компании", icon: Briefcase },
    { href: "/admin/employees", label: "Наша команда", icon: Users },
    { href: "/admin/reviews", label: "Отзывы клиентов", icon: MessageSquare },
    { href: "/admin/faq", label: "Вопросы и ответы", icon: HelpCircle },
    { href: "/admin/documents", label: "Документы", icon: FileText },
    { href: "/admin/gallery", label: "Фотогалерея", icon: Image },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#0d1317] border-r border-[#1a242c] p-5 select-none">
      {/* Логотип */}
      <div className="py-4 px-2 mb-6 border-b border-[#1a242c] flex items-center justify-between">
        <span className="font-black text-xl text-white tracking-tight flex items-center gap-2">
          3DWeb{" "}
          <span className="text-xs bg-[#1D71B8] text-white px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
            CMS
          </span>
        </span>
      </div>

      {/* Меню навигации */}
      <nav className="flex-1 space-y-1">
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsMobileMenuOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 ${
                isActive
                  ? "bg-[#1D71B8] text-white font-semibold shadow-[0_4px_20px_rgba(29,113,184,0.25)]"
                  : "text-[#8c9ca7] hover:bg-[#151e24] hover:text-white"
              }`}
            >
              <Icon
                className={`w-4 h-4 transition-transform duration-200 ${isActive ? "scale-110" : ""}`}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Футер сайдбара */}
      <div className="pt-4 border-t border-[#1a242c] flex items-center justify-between px-2">
        <Link
          href="/"
          target="_blank"
          className="text-xs text-[#526470] hover:text-[#1D71B8] flex items-center gap-1.5 font-semibold transition-colors group"
        >
          <Globe className="w-3.5 h-3.5 group-hover:rotate-12 transition-transform" />
          Смотреть сайт
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f3f6f8] flex text-[#0d1317] antialiased">
      {/* Десктопный Сайдбар */}
      <aside className="hidden lg:block w-66 sticky top-0 h-screen shrink-0 z-20">
        <SidebarContent />
      </aside>

      {/* Мобильная шапка */}
      <div className="lg:hidden fixed top-0 left-0 w-full bg-[#0d1317] border-b border-[#1a242c] h-16 flex items-center justify-between px-6 z-30">
        <span className="font-black text-lg text-white">3DWeb CMS</span>
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="text-[#8c9ca7] hover:text-white transition-colors"
        >
          {isMobileMenuOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <Menu className="w-6 h-6" />
          )}
        </button>
      </div>

      {/* Выезжающее мобильное меню */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "tween", duration: 0.25 }}
            className="lg:hidden fixed inset-y-0 left-0 w-72 pt-16 z-20"
          >
            <SidebarContent />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Подложка при открытом мобильном меню */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/40 backdrop-blur-xs z-10"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Главная контентная область */}
      <main className="flex-1 p-6 lg:p-10 pt-22 lg:pt-10 overflow-y-auto">
        <div className="max-w-4xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
