"use client";

import React, { useRef, useState } from "react";
import { addGalleryItem } from "@/app/actions";
import {
  Image as ImageWithIcon,
  Plus,
  ImagePlus,
  Type,
  Crop as CropIcon,
  Save,
  X,
  Loader2,
} from "lucide-react";
import ReactCrop, { Crop, PixelCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";

export function GalleryForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const [statusText, setStatusText] = useState("Выбрать изображение");
  const [hasFile, setHasFile] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();

  const openFilePicker = () => fileInputRef.current?.click();

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      setCropImageSrc(reader.result?.toString() || null);
    });
    reader.readAsDataURL(file);
  };

  // По умолчанию выделяем ВСЁ изображение целиком.
  // Пользователь сам решит, нужно ли что-то обрезать.
  const onImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const { width, height } = e.currentTarget;

    setCrop({ unit: "%", x: 0, y: 0, width: 100, height: 100 });
    setCompletedCrop({ unit: "px", x: 0, y: 0, width, height });
  };

  const getCroppedImgBlob = (
    image: HTMLImageElement,
    pixelCrop: PixelCrop,
  ): Promise<Blob | null> => {
    const canvas = document.createElement("canvas");
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    canvas.width = Math.max(1, Math.floor(pixelCrop.width));
    canvas.height = Math.max(1, Math.floor(pixelCrop.height));
    const ctx = canvas.getContext("2d");
    if (!ctx) return Promise.resolve(null);

    ctx.drawImage(
      image,
      pixelCrop.x * scaleX,
      pixelCrop.y * scaleY,
      pixelCrop.width * scaleX,
      pixelCrop.height * scaleY,
      0,
      0,
      pixelCrop.width,
      pixelCrop.height,
    );

    return new Promise((resolve) =>
      canvas.toBlob((blob) => resolve(blob), "image/jpeg", 0.95),
    );
  };

  const confirmCrop = async () => {
    if (
      imgRef.current &&
      completedCrop &&
      completedCrop.width > 0 &&
      completedCrop.height > 0
    ) {
      const blob = await getCroppedImgBlob(imgRef.current, completedCrop);
      if (blob) {
        const file = new File([blob], "gallery_image.jpg", {
          type: "image/jpeg",
        });
        const container = new DataTransfer();
        container.items.add(file);
        if (fileInputRef.current) {
          fileInputRef.current.files = container.files;
          setStatusText("Изображение готово к загрузке");
          setHasFile(true);
        }
      }
    }
    setCropImageSrc(null);
  };

  const cancelCrop = () => {
    setCropImageSrc(null);
    setCrop(undefined);
    setCompletedCrop(undefined);
    if (!hasFile && fileInputRef.current) {
      fileInputRef.current.value = "";
      setStatusText("Выбрать изображение");
    }
  };

  const handleSubmit = async (formData: FormData) => {
    if (!hasFile) {
      alert(
        "Сначала выберите изображение (и при необходимости зафиксируйте область).",
      );
      return;
    }
    setSubmitting(true);
    try {
      await addGalleryItem(formData);
      formRef.current?.reset();
      if (fileInputRef.current) fileInputRef.current.value = "";
      setHasFile(false);
      setStatusText("Выбрать изображение");
      setCrop(undefined);
      setCompletedCrop(undefined);
    } catch (err) {
      console.error(err);
      alert("Не удалось добавить изображение. Попробуйте ещё раз.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* ===== Модалка просмотра/обрезки (обрезка — необязательна) ===== */}
      {cropImageSrc && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#0d1317] border border-[#23303b] rounded-[24px] p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center mb-4">
                <h4 className="font-bold text-base text-white flex items-center gap-2">
                  <CropIcon className="w-4 h-4 text-[#1D71B8]" /> Обрезка
                  изображения (необязательно)
                </h4>
                <button
                  type="button"
                  onClick={cancelCrop}
                  className="text-gray-500 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-xs text-[#8c9ca7] mb-3">
                По умолчанию выделено всё фото целиком. Обрежьте рамку, только
                если это действительно нужно — иначе просто нажмите
                «Зафиксировать область».
              </p>
              <div className="flex justify-center bg-[#151e24] p-4 rounded-xl border border-[#23303b] max-h-[50vh] overflow-hidden">
                <ReactCrop
                  crop={crop}
                  onChange={(newCrop: Crop) => setCrop(newCrop)}
                  onComplete={(newCompletedCrop: PixelCrop) =>
                    setCompletedCrop(newCompletedCrop)
                  }
                >
                  <img
                    ref={imgRef}
                    src={cropImageSrc}
                    alt="Crop preview"
                    onLoad={onImageLoad}
                    className="max-w-full max-h-[45vh] object-contain"
                  />
                </ReactCrop>
              </div>
            </div>
            <div className="pt-4 flex justify-end gap-3 border-t border-[#1a242c] mt-4">
              <button
                type="button"
                onClick={cancelCrop}
                className="px-4 py-2 bg-[#151e24] border border-[#23303b] rounded-xl text-xs font-bold text-gray-400 hover:text-white cursor-pointer"
              >
                Отмена
              </button>
              <button
                type="button"
                onClick={confirmCrop}
                className="px-4 py-2 bg-[#1D71B8] hover:bg-[#165c96] rounded-xl text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" /> Зафиксировать область
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== Основная форма ===== */}
      <section className="bg-[#0d1317] p-6 md:p-8 rounded-[24px] border border-[#1a242c] shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-bold flex items-center gap-3 text-white">
            <span className="p-2 rounded-xl bg-[#151e24] border border-[#23303b] text-[#1D71B8] flex items-center justify-center">
              <ImageWithIcon className="w-5 h-5" />
            </span>
            Фотогалерея и портфолио проектов
          </h2>
          <p className="text-xs text-[#8c9ca7] mt-1">
            Загружайте скриншоты работ и кейсы. При желании можно обрезать
            картинку — по умолчанию сохраняется целиком.
          </p>
        </div>

        <form
          ref={formRef}
          action={handleSubmit}
          className="flex flex-col md:flex-row gap-4 items-stretch"
        >
          <div className="bg-[#151e24] p-4 rounded-xl border border-[#23303b] focus-within:border-[#1D71B8] flex-1 w-full">
            <label className="block text-[10px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <Type className="w-3 h-3 text-[#1D71B8]" /> Название / Подпись к
              фото (необязательно)
            </label>
            <input
              type="text"
              name="title"
              placeholder="Например: Главная страница интернет-магазина"
              className="w-full text-base font-medium text-white placeholder-[#455561] bg-transparent outline-none"
            />
          </div>

          {/* Реальный файловый инпут — сюда пишется результат (обрезанный или целый) */}
          <input
            ref={fileInputRef}
            type="file"
            id="gallery-file-input"
            name="image"
            accept="image/*"
            className="hidden"
            onChange={onFileChange}
          />

          <div className="p-2 bg-[#151e24] rounded-xl border border-[#23303b] flex items-center justify-center min-h-[58px] md:w-60 focus-within:border-[#1D71B8] shrink-0">
            <button
              type="button"
              onClick={openFilePicker}
              className="w-full text-center text-xs font-bold text-[#8c9ca7] hover:text-white transition-colors cursor-pointer py-2.5 flex items-center justify-center gap-1.5 bg-transparent border-0"
            >
              <ImagePlus className="w-4 h-4 text-[#1D71B8]" />
              <span>{statusText}</span>
            </button>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full md:w-auto bg-[#1D71B8] hover:bg-[#165c96] text-white text-base md:text-sm font-black py-4.5 md:py-3.5 px-6 rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shrink-0 shadow-md shadow-[#1D71B8]/10 self-stretch min-h-[56px] md:min-h-0 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Загрузка...
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" /> Добавить фото
              </>
            )}
          </button>
        </form>
      </section>
    </>
  );
}
