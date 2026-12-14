import { NextResponse } from "next/server";
import { db } from "@/db";
import {
  siteSettings,
  serviceCategories,
  services,
  employees,
  reviews,
  faq,
  documents,
  gallery,
} from "@/db/schema";
import { asc } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  const [
    settingsData,
    categories,
    servicesData,
    employeesData,
    reviewsData,
    faqData,
    documentsData,
    galleryData,
  ] = await Promise.all([
    db.select().from(siteSettings),
    db
      .select()
      .from(serviceCategories)
      .orderBy(asc(serviceCategories.sortOrder)),
    db.select().from(services).orderBy(asc(services.sortOrder)),
    db.select().from(employees).orderBy(asc(employees.sortOrder)),
    db.select().from(reviews),
    db.select().from(faq).orderBy(asc(faq.sortOrder)),
    db.select().from(documents).orderBy(asc(documents.sortOrder)),
    db.select().from(gallery).orderBy(asc(gallery.sortOrder)),
  ]);

  const settings = settingsData.reduce(
    (acc, item) => {
      acc[item.key] = item.value;
      return acc;
    },
    {} as Record<string, string>,
  );

  return NextResponse.json({
    settings,
    categories,
    services: servicesData,
    employees: employeesData,
    reviews: reviewsData,
    faq: faqData,
    documents: documentsData,
    gallery: galleryData,
  });
}
