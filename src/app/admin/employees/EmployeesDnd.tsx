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
  Briefcase,
  Save,
  X,
} from "lucide-react";

interface EmployeeItem {
  id: number;
  lastName: string;
  firstName: string;
  specialization: string;
  experience: string;
  education: string;
  imageUrl?: string;
  sortOrder: number;
  isArchived: number;
}

interface EmployeesDndProps {
  initialActive: EmployeeItem[];
  initialArchived: EmployeeItem[];
}

export function EmployeesDnd({
  initialActive,
  initialArchived,
}: EmployeesDndProps) {
  const [activeItems, setActiveItems] = useState<EmployeeItem[]>([]);
  const [archivedItems, setArchivedItems] = useState<EmployeeItem[]>([]);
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

  const startEditing = (e: React.MouseEvent, item: EmployeeItem) => {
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
      lastName: editData.lastName,
      firstName: editData.firstName,
      specialization: editData.specialization,
    };

    setActiveItems(
      activeItems.map((i) => (i.id === id ? { ...i, ...payload } : i)),
    );
    setArchivedItems(
      archivedItems.map((i) => (i.id === id ? { ...i, ...payload } : i)),
    );
    setEditingId(null);

    await updateEntityFields("employees", id, payload);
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
      if (itemId) await changeEntityStatus("employees", itemId, "delete");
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
          "employees",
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
      await changeEntityStatus("employees", movedItem.id, "archive");
    } else if (
      source.droppableId === "archive" &&
      destination.droppableId === "active"
    ) {
      const sourceList = Array.from(archivedItems);
      const [movedItem] = sourceList.splice(source.index, 1);
      setArchivedItems(sourceList);
      setActiveItems([...activeItems, movedItem]);
      await changeEntityStatus("employees", movedItem.id, "active");
    }
  };
  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="w-full space-y-6">
        {/* СПИСОК АКТИВНЫХ СОТРУДНИКОВ */}
        <Droppable droppableId="active">
          {(provided) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className="bg-[#0d1317] p-6 md:p-8 rounded-[24px] border border-[#1a242c] min-h-[160px]"
            >
              <h3 className="font-bold text-sm mb-4 text-[#8c9ca7] uppercase tracking-wider flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#10b981]" /> Активные
                специалисты студии (Перетаскивайте за любое место)
              </h3>

              <div className="space-y-2">
                {activeItems.length === 0 ? (
                  <p className="text-sm text-[#455561] italic py-4 text-center">
                    Список специалистов пуст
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
                            } ${snapshot.isDragging ? "shadow-2xl shadow-[#1D71B8]/25 bg-[#19242b]" : ""}`}
                          >
                            <div className="flex items-center gap-4 flex-1 w-full min-w-0">
                              {!isEditing && (
                                <span className="text-[#455561] group-hover:text-white transition-colors">
                                  <GripVertical className="w-4 h-4" />
                                </span>
                              )}

                              {/* Визуальная демонстрация: Аватарка */}
                              <div className="w-10 h-10 rounded-full bg-[#0d1317] border border-[#23303b] flex items-center justify-center text-[#1D71B8] shrink-0 font-black">
                                {item.lastName.charAt(0)}
                              </div>

                              <div className="flex-1 min-w-0 w-full">
                                {isEditing ? (
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2 w-full pr-2">
                                    <input
                                      type="text"
                                      value={editData.lastName || ""}
                                      onChange={(e) =>
                                        setEditData({
                                          ...editData,
                                          lastName: e.target.value,
                                        })
                                      }
                                      className="bg-[#0d1317] border border-[#23303b] px-3 py-2 rounded-xl text-base text-white outline-none focus:border-[#1D71B8]"
                                      placeholder="Фамилия"
                                    />
                                    <input
                                      type="text"
                                      value={editData.firstName || ""}
                                      onChange={(e) =>
                                        setEditData({
                                          ...editData,
                                          firstName: e.target.value,
                                        })
                                      }
                                      className="bg-[#0d1317] border border-[#23303b] px-3 py-2 rounded-xl text-base text-white outline-none focus:border-[#1D71B8]"
                                      placeholder="Имя"
                                    />
                                    <input
                                      type="text"
                                      value={editData.specialization || ""}
                                      onChange={(e) =>
                                        setEditData({
                                          ...editData,
                                          specialization: e.target.value,
                                        })
                                      }
                                      className="bg-[#0d1317] border border-[#23303b] px-3 py-2 rounded-xl text-base text-gray-300 outline-none focus:border-[#1D71B8]"
                                      placeholder="Специализация"
                                    />
                                  </div>
                                ) : (
                                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 w-full pr-4">
                                    <span className="text-white font-bold text-base truncate">
                                      {item.lastName} {item.firstName}
                                    </span>
                                    <div className="flex items-center gap-2 shrink-0">
                                      <span className="text-xs bg-[#0d1317] border border-[#23303b] px-2.5 py-0.5 rounded-md text-[#1D71B8] font-medium flex items-center gap-1">
                                        <Briefcase className="w-3 h-3" />{" "}
                                        {item.specialization}
                                      </span>
                                      <span className="text-xs text-gray-400 font-medium">
                                        Опыт: {item.experience}
                                      </span>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0 justify-end w-full sm:w-auto pl-14 sm:pl-0">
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

        {/* НИЖНИЕ БЛОКИ АРХИВА И МУСОРКИ (Сбалансированы по высоте, без скроллбаров) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          <Droppable droppableId="archive">
            {(provided) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className="bg-[#0d1317] p-6 rounded-[24px] border border-[#1a242c] flex flex-col justify-between h-full min-h-[180px]"
              >
                <div>
                  <h3 className="font-bold text-sm text-[#8c9ca7] uppercase tracking-wider mb-2 flex items-center gap-2">
                    <Archive className="w-4 h-4 text-[#f59e0b]" /> Архивное
                    хранилище
                  </h3>
                  <p className="text-[11px] text-[#455561] mb-4">
                    Перетащите плашку сюда для отправки в архив.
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
                              <div className="truncate w-full font-medium text-gray-300">
                                {item.lastName} {item.firstName}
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
                className={`p-6 rounded-[24px] border flex flex-col justify-between items-center text-center transition-colors min-h-[180px] h-full ${snapshot.isDraggingOver ? "bg-[#3d1414] border-red-500 shadow-2xl shadow-red-500/20" : "bg-[#1c0d0d] border-[#3a1a1a] hover:bg-[#2c0f0f]"}`}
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
                    Бросьте плашку сюда, чтобы удалить запись из базы данных
                    SQLite.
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
