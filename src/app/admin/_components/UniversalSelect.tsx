"use client";

import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Layers, Star, Sliders, Briefcase } from "lucide-react";

interface DropdownOption {
  value: string | number;
  label: string;
}

interface UniversalSelectProps {
  name: string;
  label: string;
  placeholder?: string;
  options: DropdownOption[];
  iconType: "layers" | "star" | "sliders" | "briefcase"; // Передаем безопасную строку вместо объекта
  defaultValue?: string | number;
}

export function UniversalSelect({
  name,
  label,
  placeholder = "Выберите...",
  options,
  iconType,
  defaultValue = "",
}: UniversalSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedValue, setSelectedValue] = useState<string | number>(
    defaultValue,
  );
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentOption = options.find((o) => o.value === selectedValue);

  // Словарь иконок внутри клиентского компонента
  const icons = {
    layers: Layers,
    star: Star,
    sliders: Sliders,
    briefcase: Briefcase,
  };
  const IconComponent = icons[iconType] || Layers;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div
      ref={dropdownRef}
      className="bg-[#151e24] p-4 rounded-xl border border-[#23303b] focus-within:border-[#1D71B8] relative transition-colors select-none w-full"
    >
      <label className="block text-[10px] font-bold text-[#8c9ca7] uppercase tracking-wider mb-1 flex items-center gap-1.5">
        <IconComponent className="w-3 h-3 text-[#1D71B8]" /> {label}
      </label>

      <div
        onClick={() => setIsOpen(!isOpen)}
        className="w-full text-base font-medium text-white bg-transparent border-0 outline-none cursor-pointer flex justify-between items-center pr-1 h-[24px]"
      >
        <span className={currentOption ? "text-white" : "text-[#455561]"}>
          {currentOption ? currentOption.label : placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-[#8c9ca7] transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
        />
      </div>

      {/*
        Валидируемое поле.
        ВАЖНО: type="hidden" браузер не валидирует (required игнорируется).
        Поэтому используем визуально скрытый, но настоящий input — он
        участвует в constraint validation и не даст отправить форму без выбора.
      */}
      <input
        type="text"
        name={name}
        value={selectedValue}
        onChange={() => {
          /* значение меняется только через dropdown, здесь noop */
        }}
        required
        aria-hidden="true"
        tabIndex={-1}
        className="sr-only"
      />

      {isOpen && (
        <div className="absolute left-0 right-0 mt-3 bg-[#0d1317] border border-[#23303b] rounded-xl shadow-2xl z-50 overflow-hidden max-h-[220px] overflow-y-auto">
          {options.length === 0 ? (
            <div className="p-4 text-xs text-[#455561] italic text-center">
              Вариантов пока нет
            </div>
          ) : (
            options.map((opt) => (
              <div
                key={opt.value}
                onClick={() => {
                  setSelectedValue(opt.value);
                  setIsOpen(false);
                }}
                className={`px-4 py-3 text-sm font-medium transition-colors cursor-pointer text-left border-b border-[#151e24] last:border-0 ${
                  selectedValue === opt.value
                    ? "bg-[#1D71B8] text-white"
                    : "text-gray-300 hover:bg-[#151e24] hover:text-white"
                }`}
              >
                {opt.label}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
