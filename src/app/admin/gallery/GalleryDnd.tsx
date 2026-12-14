"use client";

import React, { useState, useEffect } from "react";
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from "@hello-pangea/dnd";
import {
  changeEntityStatus,
  updateEntityOrder,
  updateEntityFields,
} from "@/app/actions";
import {
  GripVertical,
  Archive,
  Trash2,
  CheckCircle2,
  ArrowRightLeft,
} from "lucide-react";

interface GalleryItem {
  id: number;
  title?: string;
  imageUrl: string;
  sortOrder: number;
  isArchived: number;
}

interface GalleryDndProps {
  initialActive: GalleryItem[];
  initialArchived: GalleryItem[];
}

export function GalleryDnd({
  initialActive,
  initialArchived,
}: GalleryDndProps) {
  const [activeItems, setActiveItems] = useState<GalleryItem[]>([]);
  const [archivedItems, setArchivedItems] = useState<GalleryItem[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");

  useEffect(() => {
    setActiveItems(
      [...initialActive].sort((a, b) => a.sortOrder - b.sortOrder),
    );
    setArchivedItems(
      [...initialArchived].sort((a, b) => a.sortOrder - b.sortOrder),
    );
  }, [initialActive, initialArchived]);

  const startEditing = (e: React.MouseEvent, item: GalleryItem) => {
    e.stopPropagation();
    setEditingId(item.id);
    setEditTitle(item.title || "");
  };

  const saveEditing = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    setActiveItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, title: editTitle } : i)),
    );
    setArchivedItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, title: editTitle } : i)),
    );
    setEditingId(null);
    await updateEntityFields("gallery", id, { title: editTitle });
  };

  const cancelEditing = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(null);
    setEditTitle("");
  };

  const onDragEnd = async (result: DropResult) => {
    const { source, destination } = result;
    if (!destination) return;

    // === Удаление ===
    if (destination.droppableId === "delete") {
      let itemId: number | null = null;
      if (source.droppableId === "active") {
        const item = activeItems[source.index];
        itemId = item.id;
        setActiveItems(activeItems.filter((i) => i.id !== item.id));
      } else if (source.droppableId === "archive") {
        const item = archivedItems[source.index];
        itemId = item.id;
        setArchivedItems(archivedItems.filter((i) => i.id !== item.id));
      }
      if (itemId) await changeEntityStatus("gallery", itemId, "delete");
      return;
    }

    // === Перестановка внутри active ===
    if (source.droppableId === destination.droppableId) {
      if (source.droppableId === "active") {
        const reordered = Array.from(activeItems);
        const [removed] = reordered.splice(source.index, 1);
        reordered.splice(destination.index, 0, removed);
        const updated = reordered.map((item, idx) => ({
          ...item,
          sortOrder: idx,
        }));
        setActiveItems(updated);
        await updateEntityOrder(
          "gallery",
          updated.map((i) => ({ id: i.id, sortOrder: i.sortOrder })),
        );
      }
      return;
    }

    // === active → archive ===
    if (
      source.droppableId === "active" &&
      destination.droppableId === "archive"
    ) {
      const sourceList = Array.from(activeItems);
      const [movedItem] = sourceList.splice(source.index, 1);
      setActiveItems(sourceList);
      setArchivedItems([...archivedItems, movedItem]);
      await changeEntityStatus("gallery", movedItem.id, "archive");
      return;
    }

    // === archive → active ===
    if (
      source.droppableId === "archive" &&
      destination.droppableId === "active"
    ) {
      const sourceList = Array.from(archivedItems);
      const [movedItem] = sourceList.splice(source.index, 1);
      setArchivedItems(sourceList);
      const nextOrder = activeItems.length;
      setActiveItems([...activeItems, { ...movedItem, sortOrder: nextOrder }]);
      await changeEntityStatus("gallery", movedItem.id, "active");
    }
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="w-full space-y-6">
        <Droppable droppableId="active">
          {(provided) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className="bg-[#0d1317] p-6 md:p-8 rounded-[24px] border border-[#1a242c] min-h-[160px]"
            >
              <h3 className="font-bold text-sm mb-4 text-[#8c9ca7] uppercase tracking-wider flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#10b981]" /> Фотографии
                на сайте (Перетаскивайте за любое место плашки)
              </h3>
              <div className="space-y-3">
                {activeItems.length === 0 ? (
                  <p className="text-sm text-[#455561] italic py-4 text-center">
                    Галерея пуста
                  </p>
                ) : (
                  activeItems.map((item, index) => {
                    const isEditing = editingId === item.id;
                    return (
                      <Draggable
                        key={item.id.toString()}
                        draggableId={item.id.toString()}
                        index={index}
                        isDragDisabled={isEditing}
                      >
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...(!isEditing ? provided.dragHandleProps : {})}
                            className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-[#151e24] rounded-xl border transition-all select-none group ${
                              isEditing
                                ? "border-[#1D71B8]"
                                : "border-[#23303b] hover:border-[#1D71B8] cursor-grab active:cursor-grabbing"
                            } ${
                              snapshot.isDragging
                                ? "shadow-2xl shadow-[#1D71B8]/25 bg-[#19242b]"
                                : ""
                            }`}
                          >
                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 flex-1 w-full min-w-0">
                              {!isEditing && (
                                <span className="text-[#455561] group-hover:text-white transition-colors self-center">
                                  <GripVertical className="w-5 h-5" />
                                </span>
                              )}
                              {/* Крупное превью: адаптивное на мобильных */}
                              <div className="w-full sm:w-64 h-40 rounded-xl bg-[#0d1317] border border-[#23303b] overflow-hidden shrink-0">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={item.imageUrl}
                                  alt="Preview"
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="flex-1 min-w-0 w-full">
                                {isEditing ? (
                                  <input
                                    type="text"
                                    value={editTitle}
                                    onChange={(e) =>
                                      setEditTitle(e.target.value)
                                    }
                                    className="w-full bg-[#0d1317] border border-[#23303b] px-3 py-2 rounded-lg text-sm text-white outline-none focus:border-[#1D71B8]"
                                    placeholder="Подпись к фото"
                                  />
                                ) : (
                                  <span className="text-white font-semibold text-base truncate block">
                                    {item.title || (
                                      <span className="text-[#455561] italic font-normal">
                                        Фото без описания
                                      </span>
                                    )}
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0 justify-end w-full sm:w-auto">
                              {isEditing ? (
                                <>
                                  <button
                                    onClick={(e) => saveEditing(e, item.id)}
                                    className="px-4 py-2.5 md:px-3 md:py-1.5 bg-[#1D71B8] text-white text-sm md:text-xs font-bold rounded-lg cursor-pointer"
                                  >
                                    Сохранить
                                  </button>
                                  <button
                                    onClick={cancelEditing}
                                    className="px-4 py-2.5 md:px-3 md:py-1.5 bg-[#23303b] text-gray-300 text-sm md:text-xs font-bold rounded-lg cursor-pointer"
                                  >
                                    Отмена
                                  </button>
                                </>
                              ) : (
                                <button
                                  onClick={(e) => startEditing(e, item)}
                                  className="px-4 py-2.5 md:px-3 md:py-1.5 bg-[#151e24] border border-[#23303b] text-[#8c9ca7] hover:text-[#1D71B8] hover:border-[#1D71B8] text-sm md:text-xs font-bold rounded-lg transition-all cursor-pointer"
                                >
                                  Редактировать
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </Draggable>
                    );
                  })
                )}
                {provided.placeholder}
              </div>
            </div>
          )}
        </Droppable>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start [&>div]:h-full [&>div]:min-h-[180px] [&>div]:flex [&>div]:flex-col [&>div]:justify-between">
          <Droppable droppableId="archive">
            {(provided) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className="bg-[#0d1317] p-6 rounded-[24px] border border-[#1a242c]"
              >
                <div>
                  <h3 className="font-bold text-sm text-[#8c9ca7] uppercase tracking-wider mb-2 flex items-center gap-2">
                    <Archive className="w-4 h-4 text-[#f59e0b]" /> Архивное
                    хранилище
                  </h3>
                  <p className="text-[11px] text-[#455561] mb-4">
                    Перетащите плашку изображения сюда для отправки в архив.
                  </p>
                </div>
                <div className="space-y-3 w-full flex-1">
                  {archivedItems.length === 0 ? (
                    <div className="border border-dashed border-[#23303b] rounded-xl p-4 text-center text-xs text-[#455561]">
                      Архив пуст
                    </div>
                  ) : (
                    archivedItems.map((item, index) => (
                      <Draggable
                        key={item.id.toString()}
                        draggableId={item.id.toString()}
                        index={index}
                      >
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={`p-3 bg-[#151e24]/60 border border-[#23303b] rounded-xl text-sm text-gray-400 flex items-center justify-between gap-3 group cursor-grab active:cursor-grabbing ${
                              snapshot.isDragging
                                ? "border-[#f59e0b]/50 bg-[#1e1c15]"
                                : ""
                            }`}
                          >
                            <div className="flex items-center gap-3 flex-1 min-w-0 text-white">
                              <ArrowRightLeft className="w-4 h-4 text-[#f59e0b] shrink-0" />
                              {/* Адаптивное мини-превью архива */}
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={item.imageUrl}
                                alt="Mini"
                                className="w-20 h-14 md:w-32 md:h-20 object-cover rounded-lg border border-[#23303b] shrink-0"
                              />
                              <div className="truncate w-full font-medium text-gray-300 text-sm">
                                {item.title || "Фото без подписи"}
                              </div>
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))
                  )}
                  {provided.placeholder}
                </div>
              </div>
            )}
          </Droppable>

          <Droppable droppableId="delete">
            {(provided, snapshot) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className={`group p-6 rounded-[24px] border flex flex-col justify-between items-center text-center transition-colors ${
                  snapshot.isDraggingOver
                    ? "bg-[#3d1414] border-red-500 shadow-2xl shadow-red-500/20"
                    : "bg-[#1c0d0d] border-[#3a1a1a] hover:bg-[#2c0f0f]"
                }`}
              >
                <div className="py-6 space-y-2">
                  <div
                    className={`p-3 rounded-full border inline-flex items-center justify-center transition-transform group-hover:scale-110 ${
                      snapshot.isDraggingOver
                        ? "bg-red-500 text-white border-red-400"
                        : "bg-[#2c1414] text-red-500 border-[#4a2222]"
                    }`}
                  >
                    <Trash2 className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-sm text-white">
                    Уничтожить навсегда
                  </h4>
                  <p className="text-[11px] text-[#455561]">
                    Бросьте сюда плашку изображения, чтобы стереть его из базы
                    данных SQLite.
                  </p>
                </div>
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </div>
      </div>
    </DragDropContext>
  );
}
