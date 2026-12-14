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

interface DndItem {
  id: number;
  name?: string;
  title?: string;
  key?: string;
  value?: string;
  question?: string;
  answer?: string;
  description?: string;
  price?: string;
  lastName?: string;
  firstName?: string;
  specialization?: string;
  authorName?: string;
  authorRole?: string;
  text?: string;
  isArchived: number;
  sortOrder: number;
}

interface DndDashboardProps {
  type: string; // "categories", "extensions", "services", "faq"
  initialActive: DndItem[];
  initialArchived: DndItem[];
}

export function DndDashboard({
  type,
  initialActive,
  initialArchived,
}: DndDashboardProps) {
  const [activeItems, setActiveItems] = useState<DndItem[]>([]);
  const [archivedItems, setArchivedItems] = useState<DndItem[]>([]);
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

  const startEditing = (e: React.MouseEvent, item: DndItem) => {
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

    let payload: Record<string, any> = {};
    if (type === "categories") payload = { name: editData.name };
    else if (type === "extensions")
      payload = {
        key: editData.key,
        value: editData.value,
        description: editData.description,
      };
    else if (type === "faq")
      payload = { question: editData.question, answer: editData.answer };
    else if (type === "services")
      payload = {
        title: editData.title,
        price: editData.price,
        description: editData.description,
      };

    setActiveItems(
      activeItems.map((i) => (i.id === id ? { ...i, ...payload } : i)),
    );
    setArchivedItems(
      archivedItems.map((i) => (i.id === id ? { ...i, ...payload } : i)),
    );
    setEditingId(null);

    await updateEntityFields(type, id, payload);
  };

  const renderItemContentInternal = (item: DndItem, isEditing: boolean) => {
    if (type === "categories") {
      if (isEditing) {
        return (
          <input
            type="text"
            value={editData.name || ""}
            onChange={(e) => setEditData({ ...editData, name: e.target.value })}
            className="w-full md:w-2/3 bg-[#0d1317] border border-[#23303b] px-4 py-2 rounded-xl text-base text-white outline-none focus:border-[#1D71B8]"
            placeholder="Название категории"
          />
        );
      }
      return (
        <span className="font-bold text-white text-base">{item.name}</span>
      );
    }

    if (type === "extensions") {
      if (isEditing) {
        return (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 w-full pr-2">
            <input
              type="text"
              value={editData.key || ""}
              onChange={(e) =>
                setEditData({ ...editData, key: e.target.value })
              }
              className="bg-[#0d1317] border border-[#23303b] px-3 py-2 rounded-xl text-sm font-mono text-white outline-none focus:border-[#1D71B8]"
              placeholder="Ключ"
            />
            <input
              type="text"
              value={editData.value || ""}
              onChange={(e) =>
                setEditData({ ...editData, value: e.target.value })
              }
              className="bg-[#0d1317] border border-[#23303b] px-3 py-2 rounded-xl text-sm text-white outline-none focus:border-[#1D71B8]"
              placeholder="Значение"
            />
            <input
              type="text"
              value={editData.description || ""}
              onChange={(e) =>
                setEditData({ ...editData, description: e.target.value })
              }
              className="bg-[#0d1317] border border-[#23303b] px-3 py-2 rounded-xl text-sm text-gray-300 outline-none focus:border-[#1D71B8]"
              placeholder="Описание"
            />
          </div>
        );
      }
      return (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 w-full pr-4">
          <div>
            <span className="font-mono text-xs text-[#1D71B8] font-bold bg-[#0d1317] px-2 py-0.5 rounded mr-2 border border-[#23303b]">
              {item.key}
            </span>
            <span className="text-white text-base font-medium">
              {item.value}
            </span>
          </div>
          <span className="text-sm text-[#8c9ca7] font-normal">
            {item.description}
          </span>
        </div>
      );
    }

    if (type === "services") {
      if (isEditing) {
        return (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 w-full pr-2">
            <input
              type="text"
              value={editData.title || ""}
              onChange={(e) =>
                setEditData({ ...editData, title: e.target.value })
              }
              className="bg-[#0d1317] border border-[#23303b] px-3 py-2 rounded-xl text-sm text-white outline-none focus:border-[#1D71B8]"
              placeholder="Название"
            />
            <input
              type="text"
              value={editData.price || ""}
              onChange={(e) =>
                setEditData({ ...editData, price: e.target.value })
              }
              className="bg-[#0d1317] border border-[#23303b] px-3 py-2 rounded-xl text-sm text-white outline-none focus:border-[#1D71B8]"
              placeholder="Цена"
            />
            <input
              type="text"
              value={editData.description || ""}
              onChange={(e) =>
                setEditData({ ...editData, description: e.target.value })
              }
              className="bg-[#0d1317] border border-[#23303b] px-3 py-2 rounded-xl text-sm text-gray-300 outline-none focus:border-[#1D71B8]"
              placeholder="Описание"
            />
          </div>
        );
      }
      return (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 w-full pr-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-white text-base">{item.title}</span>
            <span className="text-sm text-gray-400 font-mono font-bold ml-2">
              ({item.price})
            </span>
          </div>
          <p className="text-sm text-[#8c9ca7] font-normal truncate max-w-xs md:max-w-md">
            {item.description}
          </p>
        </div>
      );
    }

    if (type === "faq") {
      if (isEditing) {
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full pr-2">
            <input
              type="text"
              value={editData.question || ""}
              onChange={(e) =>
                setEditData({ ...editData, question: e.target.value })
              }
              className="bg-[#0d1317] border border-[#23303b] px-3 py-2 rounded-xl text-sm text-white outline-none focus:border-[#1D71B8]"
              placeholder="Вопрос"
            />
            <input
              type="text"
              value={editData.answer || ""}
              onChange={(e) =>
                setEditData({ ...editData, answer: e.target.value })
              }
              className="bg-[#0d1317] border border-[#23303b] px-3 py-2 rounded-xl text-sm text-gray-300 outline-none focus:border-[#1D71B8]"
              placeholder="Ответ"
            />
          </div>
        );
      }
      return (
        <div className="flex flex-col gap-1 w-full pr-4">
          <span className="font-bold text-white text-base">
            {item.question}
          </span>
          <span className="text-sm text-[#8c9ca7] font-normal pl-4">
            {item.answer}
          </span>
        </div>
      );
    }

    return null;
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
      if (itemId) await changeEntityStatus(type, itemId, "delete");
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
          type,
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
      await changeEntityStatus(type, movedItem.id, "archive");
    } else if (
      source.droppableId === "archive" &&
      destination.droppableId === "active"
    ) {
      const sourceList = Array.from(archivedItems);
      const [movedItem] = sourceList.splice(source.index, 1);
      setArchivedItems(sourceList);
      setActiveItems([...activeItems, movedItem]);
      await changeEntityStatus(type, movedItem.id, "active");
    }
  };
  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="w-full space-y-6">
        {/* СПИСОК АКТИВНЫХ ЭЛЕМЕНТОВ */}
        <Droppable droppableId="active">
          {(provided) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className="bg-[#0d1317] p-6 md:p-8 rounded-[24px] border border-[#1a242c] min-h-[160px]"
            >
              <h3 className="font-bold text-sm mb-4 text-[#8c9ca7] uppercase tracking-wider flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#10b981]" /> Активные
                элементы (Перетаскивайте за любое место плашки)
              </h3>

              <div className="space-y-2">
                {activeItems.length === 0 ? (
                  <p className="text-sm text-[#455561] italic py-4 text-center">
                    Список пуст. Создайте элемент или перетащите его сюда.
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
                            {...(!isEditing ? provided.dragHandleProps : {})} // Включение захвата за ВСЮ площадь плашки!
                            className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-[#151e24] rounded-xl border transition-all select-none group ${
                              isEditing
                                ? "border-[#1D71B8]"
                                : "border-[#23303b] hover:border-[#1D71B8] cursor-grab active:cursor-grabbing"
                            } ${snapshot.isDragging ? "shadow-2xl shadow-[#1D71B8]/25 bg-[#19242b]" : ""}`}
                          >
                            <div className="flex items-center gap-3 flex-1 w-full">
                              {!isEditing && (
                                <span className="text-[#455561] group-hover:text-white transition-colors">
                                  <GripVertical className="w-4 h-4" />
                                </span>
                              )}
                              <span className="text-[10px] font-mono font-bold bg-[#0d1317] px-2 py-0.5 rounded text-[#8c9ca7]">
                                #{item.sortOrder}
                              </span>

                              <div className="flex-1 text-white font-medium w-full">
                                {renderItemContentInternal(item, isEditing)}
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0 justify-end w-full sm:w-auto pl-7 sm:pl-0">
                              {isEditing ? (
                                <>
                                  <button
                                    onClick={(e) => saveEditing(e, item.id)}
                                    className="px-4 py-2.5 md:px-3 md:py-1.5 bg-[#1D71B8] hover:bg-[#165c96] text-white text-sm md:text-xs font-bold rounded-lg transition-colors cursor-pointer"
                                  >
                                    Сохранить
                                  </button>
                                  <button
                                    onClick={cancelEditing}
                                    className="px-4 py-2.5 md:px-3 md:py-1.5 bg-[#23303b] hover:bg-[#2d3d4a] text-gray-300 hover:text-white text-sm md:text-xs font-bold rounded-lg transition-colors cursor-pointer"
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

        {/* НИЖНЯЯ ПАНЕЛЬ: АРХИВ И КОРЗИНА */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {/* ХРАНИЛИЩЕ АРХИВА (Убран фиксированный скроллбар) */}
          <Droppable droppableId="archive">
            {(provided) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className="bg-[#0d1317] p-6 rounded-[24px] border border-[#1a242c] flex flex-col justify-between"
              >
                <div>
                  <h3 className="font-bold text-sm text-[#8c9ca7] uppercase tracking-wider mb-2 flex items-center gap-2">
                    <Archive className="w-4 h-4 text-[#f59e0b]" /> Архивное
                    хранилище
                  </h3>
                  <p className="text-[11px] text-[#455561] mb-4">
                    Перетащите активную плашку сюда для отправки в архив.
                  </p>
                </div>

                <div className="space-y-2 w-full">
                  {archivedItems.length === 0 ? (
                    <div className="border border-dashed border-[#23303b] rounded-xl p-4 text-center text-xs text-[#455561]">
                      Архив пуст
                    </div>
                  ) : (
                    archivedItems.map((item, index) => {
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
                              {...(!isEditing ? provided.dragHandleProps : {})} // Включение захвата за ВСЮ площадь архивной плашки
                              className={`p-3 bg-[#151e24]/60 border border-[#23303b] rounded-xl text-sm text-gray-400 flex items-center justify-between gap-2 group cursor-grab active:cursor-grabbing ${
                                snapshot.isDragging
                                  ? "border-[#f59e0b]/50 bg-[#1e1c15]"
                                  : ""
                              }`}
                            >
                              <div className="flex items-center gap-2 flex-1 min-w-0">
                                <ArrowRightLeft className="w-3 h-3 text-[#f59e0b] shrink-0" />
                                <div className="truncate w-full text-white font-medium">
                                  {renderItemContentInternal(item, isEditing)}
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                {isEditing ? (
                                  <>
                                    <button
                                      onClick={(e) => saveEditing(e, item.id)}
                                      className="text-[#1D71B8] hover:text-white text-xs font-bold px-1.5 py-0.5 bg-[#0d1317] rounded"
                                    >
                                      ОК
                                    </button>
                                    <button
                                      onClick={cancelEditing}
                                      className="text-gray-500 hover:text-white text-xs font-bold px-1.5 py-0.5 bg-[#0d1317] rounded"
                                    >
                                      Х
                                    </button>
                                  </>
                                ) : (
                                  <button
                                    onClick={(e) => startEditing(e, item)}
                                    className="text-[#455561] hover:text-[#1D71B8] text-sm md:text-xs font-bold transition-colors px-2 py-1 cursor-pointer"
                                  >
                                    Изм.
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

          {/* МУСОРНАЯ КОРЗИНА */}
          <Droppable droppableId="delete">
            {(provided, snapshot) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className={`p-6 rounded-[24px] border flex flex-col justify-between items-center text-center group transition-colors min-h-[180px] ${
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
                  <h4 className="font-bold text-sm text-red-200 uppercase tracking-wider">
                    Уничтожить / Удалить навсегда
                  </h4>
                  <p className="text-[11px] text-red-400/60 max-w-xs">
                    Бросьте сюда любой элемент из списков выше, чтобы стереть
                    его из физической базы данных SQLite.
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
