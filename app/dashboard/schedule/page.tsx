"use client";

import React, { useMemo, useState } from "react";
import { Calendar, Clock, Plus, Trash2 } from "lucide-react";
import { useSitePulse, type ScheduleEvent } from "@/lib/sitepulse-store";

export default function SchedulePage() {
  const { state, addScheduleEvent, deleteScheduleEvent } = useSitePulse();
  const [title, setTitle] = useState("");
  const [crewName, setCrewName] = useState("Framing Crew A");
  const [date, setDate] = useState("2026-12-07");
  const [startTime, setStartTime] = useState("07:00");
  const [endTime, setEndTime] = useState("16:00");
  const [type, setType] = useState<ScheduleEvent["type"]>("SHIFT");
  const [notes, setNotes] = useState("");

  const events = useMemo(
    () =>
      state.selectedProjectId === "ALL"
        ? state.scheduleEvents
        : state.scheduleEvents.filter((e) => e.projectId === state.selectedProjectId),
    [state.scheduleEvents, state.selectedProjectId],
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const projectId =
      state.selectedProjectId !== "ALL"
        ? state.selectedProjectId
        : (state.projects[0]?.id ?? "");
    addScheduleEvent({
      projectId,
      title: title.trim(),
      crewName: crewName.trim() || "General Crew",
      date,
      startTime,
      endTime,
      type,
      notes: notes.trim(),
    });
    setTitle("");
    setNotes("");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Site Schedule</h1>
        <p className="mt-1 text-sm text-slate-500">
          Plan crew shifts, material deliveries, milestones, and inspections across your active
          sites.
        </p>
      </div>

      {/* Add Schedule Event Form */}
      <form
        onSubmit={handleSubmit}
        className="grid gap-3 rounded-2xl border border-orange-100 bg-white p-5 shadow-xs sm:grid-cols-2 lg:grid-cols-6"
      >
        <input
          type="text"
          required
          placeholder="Event title (e.g. Steel Deck Pour)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#DF6111] focus:outline-none lg:col-span-2"
        />
        <input
          type="text"
          placeholder="Crew name"
          value={crewName}
          onChange={(e) => setCrewName(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#DF6111] focus:outline-none"
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#DF6111] focus:outline-none"
        />
        <select
          value={type}
          onChange={(e) => setType(e.target.value as ScheduleEvent["type"])}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#DF6111] focus:outline-none"
        >
          <option value="SHIFT">Shift</option>
          <option value="MILESTONE">Milestone</option>
          <option value="INSPECTION">Inspection</option>
          <option value="DELIVERY">Delivery</option>
        </select>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#DF6111] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#c8550e]"
        >
          <Plus className="h-4 w-4" /> Add Event
        </button>
        <div className="flex items-center gap-2 lg:col-span-2">
          <input
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
          />
          <span className="text-xs text-slate-400">to</span>
          <input
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
          />
        </div>
        <input
          type="text"
          placeholder="Optional notes (gate access, crane slot, etc.)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs focus:border-[#DF6111] focus:outline-none lg:col-span-4"
        />
      </form>

      {/* Schedule List */}
      <div className="space-y-3">
        {events.length === 0 ? (
          <div className="rounded-2xl border border-orange-100 bg-white p-10 text-center text-sm text-slate-500">
            <Calendar className="mx-auto mb-2 h-8 w-8 text-orange-300" />
            No scheduled events yet. Add your first crew shift or site milestone above.
          </div>
        ) : (
          events.map((ev) => (
            <div
              key={ev.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-orange-100 bg-white p-4 shadow-xs"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-orange-50 text-[#DF6111]">
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900">{ev.title}</span>
                    <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-[#DF6111]">
                      {ev.type}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span>{ev.date}</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {ev.startTime} – {ev.endTime}
                    </span>
                    <span>Crew: {ev.crewName}</span>
                  </div>
                  {ev.notes && <p className="mt-1 text-xs text-slate-600">{ev.notes}</p>}
                </div>
              </div>
              <button
                type="button"
                onClick={() => deleteScheduleEvent(ev.id)}
                aria-label="Delete event"
                className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
