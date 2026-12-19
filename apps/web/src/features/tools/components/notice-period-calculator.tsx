"use client";

import { useEffect, useState } from "react";
import { CalendarPlus, Plus, X } from "lucide-react";

import {
  buildIcsEvent,
  calculateBuyout,
  calculateNotice,
  daysBetween,
  formatLongDate,
  parseIsoDate,
  validateNotice,
  type CountingMode,
  type NoticeInput,
  type NoticeUnit,
} from "@/lib/tools/notice-period";
import { cn } from "@/lib/utils/cn";

import { usePersistentState, trackToolAction, useTrackFirstUse } from "../hooks/use-tool-state";
import { CopyButton, TOOL_BUTTON_BASE, TOOL_BUTTON_SECONDARY } from "./copy-button";
import { FIELD_CLASS, Field, Panel, SegmentedControl } from "./tool-ui";

const TOOL = "notice-period-calculator";

type FormState = {
  resignationDate: string;
  noticeLength: string;
  unit: NoticeUnit;
  counting: CountingMode;
  saturdayIsWorking: boolean;
  includeResignationDay: boolean;
  holidays: string[];
  desiredLastDay: string;
  monthlySalary: string;
  dailyRateBasis: "30" | "actual";
};

const DEFAULTS: FormState = {
  resignationDate: "",
  noticeLength: "90",
  unit: "days",
  counting: "calendar",
  saturdayIsWorking: false,
  includeResignationDay: false,
  holidays: [],
  desiredLastDay: "",
  monthlySalary: "",
  dailyRateBasis: "30",
};

const QUICK_PICKS: Array<{ label: string; length: string; unit: NoticeUnit }> = [
  { label: "15 days", length: "15", unit: "days" },
  { label: "30 days", length: "30", unit: "days" },
  { label: "60 days", length: "60", unit: "days" },
  { label: "90 days", length: "90", unit: "days" },
  { label: "1 month", length: "1", unit: "months" },
  { label: "2 months", length: "2", unit: "months" },
  { label: "3 months", length: "3", unit: "months" },
];

/** Today in the visitor's own time zone, as "YYYY-MM-DD". */
function localToday(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

const SHARE_KEYS = { resignationDate: "d", noticeLength: "n", unit: "u", counting: "c" } as const;

function loadFromUrl(): FormState | null {
  const params = new URLSearchParams(window.location.search);
  const date = params.get(SHARE_KEYS.resignationDate);
  if (!date || parseIsoDate(date) === null) return null;
  const unit = params.get(SHARE_KEYS.unit);
  const counting = params.get(SHARE_KEYS.counting);
  return {
    ...DEFAULTS,
    resignationDate: date,
    noticeLength: params.get(SHARE_KEYS.noticeLength) ?? DEFAULTS.noticeLength,
    unit: unit === "weeks" || unit === "months" ? unit : "days",
    counting: counting === "working" ? "working" : "calendar",
    includeResignationDay: params.get("i") === "1",
    saturdayIsWorking: params.get("s") === "1",
  };
}

const formatMoney = (value: number) =>
  `₹${Math.round(value).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

function Checkbox({
  id,
  checked,
  onChange,
  children,
}: {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start gap-2.5 text-[13.5px] text-[var(--color-secondary)]">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 size-4 shrink-0 accent-[var(--color-foreground)]"
      />
      <span>{children}</span>
    </label>
  );
}

export function NoticePeriodCalculator() {
  const [form, setForm, ready] = usePersistentState<FormState>(`tools:${TOOL}:v1`, DEFAULTS, loadFromUrl);
  const [today, setToday] = useState("");
  const [holidayDraft, setHolidayDraft] = useState("");
  const markUsed = useTrackFirstUse(TOOL);

  // "Today" depends on the visitor's clock, so it is only known after hydration.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setToday(localToday());
  }, []);

  const resignationDate = form.resignationDate || today;

  function update(patch: Partial<FormState>, action = "edit") {
    setForm((prev) => ({ ...prev, ...patch }));
    markUsed(action);
  }

  const input: NoticeInput | null = resignationDate
    ? {
        resignationDate,
        noticeLength: Number(form.noticeLength),
        unit: form.unit,
        counting: form.counting,
        saturdayIsWorking: form.saturdayIsWorking,
        includeResignationDay: form.includeResignationDay,
        holidays: form.holidays,
      }
    : null;

  const error = input ? validateNotice(input) : null;
  // Cheap to compute (at most a couple of years of days), so no memoisation.
  const result = input && !error ? calculateNotice(input) : null;

  const buyout =
    result && form.desiredLastDay && parseIsoDate(form.desiredLastDay) !== null
      ? calculateBuyout({
          lastWorkingDay: result.lastWorkingDay,
          desiredLastDay: form.desiredLastDay,
          monthlySalary: Number(form.monthlySalary) || 0,
          dailyRateBasis: form.dailyRateBasis,
        })
      : null;

  const daysLeft = result && today ? daysBetween(today, result.lastWorkingDay) : null;

  const summary = result
    ? `Resignation: ${formatLongDate(resignationDate)}\nNotice: ${form.noticeLength} ${form.unit} (${form.counting === "working" && form.unit !== "months" ? "working days" : "calendar days"})\nLast working day: ${formatLongDate(result.lastWorkingDay)}\n${result.calendarDays} calendar days, ${result.workingDays} working days`
    : "";

  const shareUrl =
    result && typeof window !== "undefined"
      ? `${window.location.origin}${window.location.pathname}?${new URLSearchParams({
          d: resignationDate,
          n: form.noticeLength,
          u: form.unit,
          c: form.counting,
          ...(form.includeResignationDay ? { i: "1" } : {}),
          ...(form.saturdayIsWorking ? { s: "1" } : {}),
        }).toString()}`
      : "";

  function downloadIcs() {
    if (!result) return;
    const blob = new Blob([buildIcsEvent(result.lastWorkingDay, new Date().toISOString())], {
      type: "text/calendar;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `last-working-day-${result.lastWorkingDay}.ics`;
    link.click();
    URL.revokeObjectURL(url);
    trackToolAction(TOOL, "calendar");
  }

  function addHoliday() {
    if (parseIsoDate(holidayDraft) === null || form.holidays.includes(holidayDraft)) return;
    update({ holidays: [...form.holidays, holidayDraft].sort() }, "holiday");
    setHolidayDraft("");
  }

  const workingMode = form.counting === "working" && form.unit !== "months";

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
      <Panel>
        <Field label="Resignation date" htmlFor="np-date" hint="The date your company records for the resignation.">
          <input
            id="np-date"
            type="date"
            value={resignationDate}
            onChange={(event) => update({ resignationDate: event.target.value })}
            className={FIELD_CLASS}
          />
        </Field>

        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-medium text-[var(--color-foreground)]">Notice period</span>
          <div className="flex gap-2">
            <input
              aria-label="Notice length"
              type="number"
              inputMode="numeric"
              min={1}
              value={form.noticeLength}
              onChange={(event) => update({ noticeLength: event.target.value })}
              className={cn(FIELD_CLASS, "w-28")}
            />
            <select
              aria-label="Notice unit"
              value={form.unit}
              onChange={(event) => update({ unit: event.target.value as NoticeUnit })}
              className={cn(FIELD_CLASS, "w-auto")}
            >
              <option value="days">days</option>
              <option value="weeks">weeks</option>
              <option value="months">months</option>
            </select>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_PICKS.map((pick) => {
              const active = form.noticeLength === pick.length && form.unit === pick.unit;
              return (
                <button
                  key={pick.label}
                  type="button"
                  onClick={() => update({ noticeLength: pick.length, unit: pick.unit }, "quick_pick")}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[12.5px] transition-colors",
                    active
                      ? "border-[var(--color-foreground)] text-[var(--color-foreground)]"
                      : "border-[var(--color-border)] text-[var(--color-secondary)] hover:border-[var(--color-border-strong)]"
                  )}
                >
                  {pick.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-medium text-[var(--color-foreground)]">Count</span>
          <SegmentedControl
            label="Count"
            value={form.counting}
            options={[
              { value: "calendar", label: "Calendar days" },
              { value: "working", label: "Working days only" },
            ]}
            onChange={(counting) => update({ counting }, "counting")}
          />
          {form.counting === "working" && form.unit === "months" ? (
            <p className="text-[12px] text-[var(--color-muted)]">
              Months always run to the same date, so working-day counting applies to days and weeks only.
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2.5">
          <Checkbox
            id="np-include"
            checked={form.includeResignationDay}
            onChange={(includeResignationDay) => update({ includeResignationDay })}
          >
            Count the resignation day as day 1
          </Checkbox>
          {workingMode ? (
            <Checkbox
              id="np-saturday"
              checked={form.saturdayIsWorking}
              onChange={(saturdayIsWorking) => update({ saturdayIsWorking })}
            >
              Saturday is a working day (six-day week)
            </Checkbox>
          ) : null}
        </div>

        {workingMode ? (
          <Field label="Public holidays to skip" htmlFor="np-holiday">
            <div className="flex gap-2">
              <input
                id="np-holiday"
                type="date"
                value={holidayDraft}
                onChange={(event) => setHolidayDraft(event.target.value)}
                className={FIELD_CLASS}
              />
              <button type="button" onClick={addHoliday} className={cn(TOOL_BUTTON_BASE, TOOL_BUTTON_SECONDARY, "h-auto")}>
                <Plus size={14} />
                Add
              </button>
            </div>
            {form.holidays.length > 0 ? (
              <ul className="flex flex-wrap gap-1.5 pt-1">
                {form.holidays.map((day) => (
                  <li
                    key={day}
                    className="inline-flex items-center gap-1 rounded-full bg-[var(--color-surface-2)] py-0.5 pl-2.5 pr-1 text-[12px] text-[var(--color-secondary)]"
                  >
                    {formatLongDate(day)}
                    <button
                      type="button"
                      aria-label={`Remove ${formatLongDate(day)}`}
                      onClick={() => update({ holidays: form.holidays.filter((item) => item !== day) })}
                      className="rounded-full p-0.5 hover:text-[var(--color-foreground)]"
                    >
                      <X size={12} />
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </Field>
        ) : null}
      </Panel>

      <div className="flex flex-col gap-5 lg:sticky lg:top-24 lg:self-start">
        <Panel>
          <h2 className="text-[13px] font-medium uppercase tracking-[0.1em] text-[var(--color-muted)]">
            Last working day
          </h2>
          {error ? (
            <p className="text-[14px] text-amber-500">{error}</p>
          ) : result && ready ? (
            <div className="flex flex-col gap-4" aria-live="polite">
              <p className="text-[28px] font-semibold leading-tight tracking-[-0.02em] text-[var(--color-foreground)] sm:text-[32px]">
                {formatLongDate(result.lastWorkingDay)}
              </p>
              <dl className="grid grid-cols-3 gap-3">
                {[
                  { label: "Calendar days", value: result.calendarDays },
                  { label: "Working days", value: result.workingDays },
                  {
                    label: daysLeft !== null && daysLeft < 0 ? "Days ago" : "Days from today",
                    value: daysLeft === null ? "–" : Math.abs(daysLeft),
                  },
                ].map((item) => (
                  <div key={item.label} className="rounded-lg bg-[var(--color-surface-2)] p-3">
                    <dt className="text-[11.5px] text-[var(--color-muted)]">{item.label}</dt>
                    <dd className="text-[20px] font-semibold tabular-nums text-[var(--color-foreground)]">{item.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="text-[12.5px] text-[var(--color-muted)]">
                Notice runs from {formatLongDate(result.noticeStart)} to {formatLongDate(result.lastWorkingDay)}, both days included.
              </p>
              <div className="flex flex-wrap gap-2">
                <CopyButton
                  text={summary}
                  label="Copy result"
                  variant="primary"
                  onCopied={() => trackToolAction(TOOL, "copy")}
                />
                <button type="button" onClick={downloadIcs} className={cn(TOOL_BUTTON_BASE, TOOL_BUTTON_SECONDARY)}>
                  <CalendarPlus size={14} />
                  Add to calendar
                </button>
                <CopyButton
                  text={shareUrl}
                  label="Copy share link"
                  copiedLabel="Link copied"
                  onCopied={() => trackToolAction(TOOL, "share")}
                />
              </div>
            </div>
          ) : (
            <p className="text-[14px] text-[var(--color-muted)]">Calculating…</p>
          )}
        </Panel>

        <Panel>
          <div className="flex flex-col gap-1">
            <h2 className="text-[15px] font-semibold text-[var(--color-foreground)]">Notice buyout</h2>
            <p className="text-[13px] leading-relaxed text-[var(--color-secondary)]">
              Leaving early? Work out the salary for the notice days you would not serve.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Leave on" htmlFor="np-desired">
              <input
                id="np-desired"
                type="date"
                value={form.desiredLastDay}
                max={result?.lastWorkingDay}
                onChange={(event) => update({ desiredLastDay: event.target.value }, "buyout")}
                className={FIELD_CLASS}
              />
            </Field>
            <Field label="Monthly salary (₹)" htmlFor="np-salary" hint="Basic or gross, as your contract says.">
              <input
                id="np-salary"
                type="number"
                inputMode="numeric"
                min={0}
                placeholder="60000"
                value={form.monthlySalary}
                onChange={(event) => update({ monthlySalary: event.target.value }, "buyout")}
                className={FIELD_CLASS}
              />
            </Field>
          </div>
          <SegmentedControl
            label="Daily rate"
            value={form.dailyRateBasis}
            options={[
              { value: "30", label: "Salary ÷ 30" },
              { value: "actual", label: "Actual days in month" },
            ]}
            onChange={(dailyRateBasis) => update({ dailyRateBasis }, "buyout")}
          />
          {buyout ? (
            <div className="flex flex-col gap-1 rounded-lg bg-[var(--color-surface-2)] p-4" aria-live="polite">
              {buyout.shortfallDays === 0 ? (
                <p className="text-[14px] text-[var(--color-secondary)]">
                  That date is on or after the last working day, so there is nothing to buy out.
                </p>
              ) : (
                <>
                  <p className="text-[13px] text-[var(--color-muted)]">
                    {buyout.shortfallDays} unserved days × {formatMoney(buyout.dailyRate)} a day
                  </p>
                  <p className="text-[26px] font-semibold tabular-nums text-[var(--color-foreground)]">
                    {Number(form.monthlySalary) > 0 ? formatMoney(buyout.amount) : `${buyout.shortfallDays} days`}
                  </p>
                  {Number(form.monthlySalary) > 0 ? null : (
                    <p className="text-[12.5px] text-[var(--color-muted)]">Add the monthly salary to see the amount.</p>
                  )}
                </>
              )}
            </div>
          ) : null}
        </Panel>
      </div>
    </div>
  );
}
