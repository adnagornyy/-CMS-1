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
  Star,
  Edit3,
  Save,
  X,
} from "lucide-react";

interface ReviewItem {
  id: number;
  authorName: string;
  authorRole: string;
  text: string;
  rating: number;
  sortOrder: number;
  isArchived: number;
}

interface ReviewsDndProps {
  initialActive: ReviewItem[];
  initialArchived: ReviewItem[];
}

export function ReviewsDnd({
  initialActive,
  initialArchived,
}: ReviewsDndProps) {
  const [activeItems, setActiveItems] = useState<ReviewItem[]>([]);
  const [archivedItems, setArchivedItems] = useState<ReviewItem[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editData, setEditData] = useState<any>({});

  useEffect(() => {
    setActiveItems(
      [...initialActive].sort((a, b) => a.sortOrder - b.sortOrder),
    );
    setArchivedItems(
      [...initialArchived].sort((a, b) => a.sortOrder - b.sortOrder),
    );
  }, [initialActive, initialArchived]);

  const startEditing = (e: React.MouseEvent, item: ReviewItem) => {
    e.stopPropagation();
    setEditingId(item.id);
    setEditData({ ...item });
  };

  const cancelEditing = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(null);
    setEditData({});
  };

  const saveEditing = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    const payload = {
      authorName: editData.authorName,
      authorRole: editData.authorRole,
      text: editData.text,
    };

    setActiveItems(
      activeItems.map((i) => (i.id === id ? { ...i, ...payload } : i)),
    );
    setArchivedItems(
      archivedItems.map((i) => (i.id === id ? { ...i, ...payload } : i)),
    );
    setEditingId(null);

    await updateEntityFields("reviews", id, payload);
  };
  const onDragEnd = async (result: DropResult) => {
    const { source, destination } = result;
    if (!destination) return;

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
      if (itemId) await changeEntityStatus("reviews", itemId, "delete");
      return;
    }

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
          "reviews",
          updated.map((i) => ({ id: i.id, sortOrder: i.sortOrder })),
        );
      }
      return;
    }

    if (
      source.droppableId === "active" &&
      destination.droppableId === "archive"
    ) {
      const sourceList = Array.from(activeItems);
      const [movedItem] = sourceList.splice(source.index, 1);
      setActiveItems(sourceList);
      setArchivedItems(
        [...archivedItems, movedItem].sort((a, b) => a.sortOrder - b.sortOrder),
      );
      await changeEntityStatus("reviews", movedItem.id, "archive");
    } else if (
      source.droppableId === "archive" &&
      destination.droppableId === "active"
    ) {
      const sourceList = Array.from(archivedItems);
      const [movedItem] = sourceList.splice(source.index, 1);
      setArchivedItems(sourceList);
      setActiveItems([...activeItems, movedItem]);
      await changeEntityStatus("reviews", movedItem.id, "active");
    }
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="w-full space-y-6">
        {/* СПИСОК АКТИВНЫХ ОТЗЫВОВ */}
        <Droppable droppableId="active">
          {(provided) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className="bg-[#0d1317] p-6 md:p-8 rounded-[24px] border border-[#1a242c] min-h-[160px]"
            >
              <h3 className="font-bold text-sm mb-4 text-[#8c9ca7] uppercase tracking-wider flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#10b981]" /> Активные
                отзывы на сайте (Перетаскивайте в любое место плашки)
              </h3>

              <div className="space-y-2">
                {activeItems.length === 0 ? (
                  <p className="text-sm text-[#455561] italic py-4 text-center">
                    Список отзывов пуст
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
                            className={`flex flex-col sm:flex-row sm:items-start justify-between gap-4 p-5 bg-[#151e24] rounded-xl border transition-all select-none group ${
                              isEditing
                                ? "border-[#1D71B8]"
                                : "border-[#23303b] hover:border-[#1D71B8] cursor-grab active:cursor-grabbing"
                            } ${snapshot.isDragging ? "shadow-2xl shadow-[0_12px_40px_rgba(29,113,184,0.15)] bg-[#19242b]" : ""}`}
                          >
                            <div className="flex items-start gap-4 flex-1 w-full min-w-0">
                              {!isEditing && (
                                <span className="text-[#455561] group-hover:text-white transition-colors pt-1">
                                  <GripVertical className="w-4 h-4" />
                                </span>
                              )}

                              <div className="flex-1 min-w-0 w-full">
                                {isEditing ? (
                                  <div className="grid grid-cols-1 gap-3 w-full pr-2">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                      <input
                                        type="text"
                                        value={editData.authorName || ""}
                                        onChange={(e) =>
                                          setEditData({
                                            ...editData,
                                            authorName: e.target.value,
                                          })
                                        }
                                        className="bg-[#0d1317] border border-[#23303b] px-3 py-2 rounded-xl text-base text-white outline-none focus:border-[#1D71B8]"
                                        placeholder="Имя клиента"
                                      />
                                      <input
                                        type="text"
                                        value={editData.authorRole || ""}
                                        onChange={(e) =>
                                          setEditData({
                                            ...editData,
                                            authorRole: e.target.value,
                                          })
                                        }
                                        className="bg-[#0d1317] border border-[#23303b] px-3 py-2 rounded-xl text-base text-white outline-none focus:border-[#1D71B8]"
                                        placeholder="Должность"
                                      />
                                    </div>
                                    <textarea
                                      value={editData.text || ""}
                                      onChange={(e) =>
                                        setEditData({
                                          ...editData,
                                          text: e.target.value,
                                        })
                                      }
                                      className="bg-[#0d1317] border border-[#23303b] px-3 py-2 rounded-xl text-base text-gray-300 outline-none focus:border-[#1D71B8] min-h-[70px] resize-none"
                                      placeholder="Текст отзыва"
                                    />
                                  </div>
                                ) : (
                                  <div className="flex flex-col gap-1.5 w-full pr-4">
                                    {/* НАСТОЯЩИЙ ПОЛНОЦЕННЫЙ ПРЕДПОКАЗ ОТЗЫВА */}
                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                      <span className="text-white font-bold text-base">
                                        {item.authorName}
                                      </span>
                                      <span className="text-xs text-[#8c9ca7] font-medium">
                                        — {item.authorRole}
                                      </span>
                                      <div className="flex items-center gap-0.5 text-amber-400 font-mono text-xs ml-auto">
                                        {Array.from({
                                          length: item.rating,
                                        }).map((_, i) => (
                                          <Star
                                            key={i}
                                            className="w-3.5 h-3.5 fill-current shrink-0"
                                          />
                                        ))}
                                      </div>
                                    </div>
                                    <p className="text-sm text-gray-300 font-normal leading-relaxed italic pl-1">
                                      «{item.text}»
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0 justify-end w-full sm:w-auto pl-8 sm:pl-0 sm:pt-0.5">
                              {isEditing ? (
                                <>
                                  <button
                                    onClick={(e) => saveEditing(e, item.id)}
                                    className="px-4 py-2.5 md:px-3 md:py-1.5 bg-[#1D71B8] hover:bg-[#165c96] text-white text-sm md:text-xs font-bold rounded-lg cursor-pointer"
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
                                  className="px-4 py-2.5 md:px-3 md:py-1.5 bg-[#151e24] border border-[#23303b] text-sm md:text-xs font-bold rounded-lg text-[#8c9ca7] hover:text-[#1D71B8] hover:border-[#1D71B8] transition-all cursor-pointer"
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

        {/* НИЖНИЕ БЛОКИ АРХИВА И МУСОРКИ */}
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
                    Перетащите плашку отзыва сюда для отправки в архив.
                  </p>
                </div>
                <div className="space-y-2 w-full flex-1">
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
                            className={`p-3 bg-[#151e24]/60 border border-[#23303b] rounded-xl text-sm text-gray-400 flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing ${snapshot.isDragging ? "border-[#f59e0b]/50 bg-[#1e1c15]" : ""}`}
                          >
                            <div className="flex items-center gap-2 flex-1 min-w-0 text-white">
                              <ArrowRightLeft className="w-3 h-3 text-[#f59e0b] shrink-0" />
                              <div className="truncate w-full font-medium text-gray-300 text-xs">
                                {item.authorName} ({item.authorRole})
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
                className={`p-6 rounded-[24px] border flex flex-col justify-between items-center text-center transition-colors ${snapshot.isDraggingOver ? "bg-[#3d1414] border-red-500 shadow-2xl shadow-red-500/20" : "bg-[#1c0d0d] border-[#3a1a1a] hover:bg-[#2c0f0f]"}`}
              >
                <div className="py-6 space-y-2">
                  <div
                    className={`p-3 rounded-full border inline-flex items-center justify-center transition-transform group-hover:scale-110 ${snapshot.isDraggingOver ? "bg-red-500 text-white border-red-400" : "bg-[#2c1414] text-red-500 border-[#4a2222]"}`}
                  >
                    <Trash2 className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-sm text-red-200 uppercase tracking-wider">
                    Уничтожить навсегда
                  </h4>
                  <p className="text-[11px] text-red-400/60 max-w-xs">
                    Бросьте сюда отзыв, чтобы навсегда удалить его из базы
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
