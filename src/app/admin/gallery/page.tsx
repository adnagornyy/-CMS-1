import { db } from "@/db";
import { gallery } from "@/db/schema";
import { asc } from "drizzle-orm";
import { GalleryDnd } from "./GalleryDnd";
import { GalleryForm } from "./GalleryForm";

export const revalidate = 0;

export default async function AdminGalleryPage() {
  // Вытягиваем элементы фотогалереи из SQLite базы данных
  const galleryList = await db
    .select()
    .from(gallery)
    .orderBy(asc(gallery.sortOrder));

  const active = galleryList
    .filter((item) => item.isArchived === 0)
    .map((item) => ({
      id: item.id,
      title: item.title ?? undefined,
      imageUrl: item.imageUrl,
      sortOrder: item.sortOrder,
      isArchived: item.isArchived,
    }));

  const archived = galleryList
    .filter((item) => item.isArchived === 1)
    .map((item) => ({
      id: item.id,
      title: item.title ?? undefined,
      imageUrl: item.imageUrl,
      sortOrder: item.sortOrder,
      isArchived: item.isArchived,
    }));

  return (
    <div className="w-full space-y-6 text-white selection:bg-[#1D71B8] selection:text-white">
      {/* Клиентская Bento-форма */}
      <GalleryForm />

      {/* Интерактивная доска со встроенным кроппером и живыми миниатюрами */}
      <GalleryDnd initialActive={active} initialArchived={archived} />
    </div>
  );
}
