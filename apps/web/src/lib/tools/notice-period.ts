/**
 * Notice period and last working day calculator.
 *
 * All dates are plain calendar dates ("YYYY-MM-DD") handled in UTC, so the
 * result never shifts by a day because of the visitor's time zone. Pure
 * functions only, unit tested with `node --test`.
 */

export type NoticeUnit = "days" | "weeks" | "months";
export type CountingMode = "calendar" | "working";

export type NoticeInput = {
  /** Date the resignation was submitted, "YYYY-MM-DD". */
  resignationDate: string;
  noticeLength: number;
  unit: NoticeUnit;
  /** Calendar days (most contracts) or working days only. */
  counting: CountingMode;
  /** Working-day mode: true for a six-day week (only Sunday off). */
  saturdayIsWorking: boolean;
  /** Count the resignation day itself as day 1 of the notice. */
  includeResignationDay: boolean;
  /** Public holidays to skip in working-day mode, "YYYY-MM-DD". */
  holidays: string[];
};

export type NoticeResult = {
  /** Last working day, "YYYY-MM-DD". */
  lastWorkingDay: string;
  /** First day of the notice period, "YYYY-MM-DD". */
  noticeStart: string;
  /** Calendar days from notice start to last working day, both included. */
  calendarDays: number;
  /** Working days in the same span (Mon to Fri, or Mon to Sat). */
  workingDays: number;
};

export type BuyoutInput = {
  lastWorkingDay: string;
  /** The date the person wants to leave instead, "YYYY-MM-DD". */
  desiredLastDay: string;
  /** Monthly salary the contract uses for buyout (often basic, sometimes gross). */
  monthlySalary: number;
  /** Divide by 30 (common) or by the days in each month. */
  dailyRateBasis: "30" | "actual";
};

export type BuyoutResult = {
  /** Calendar days of notice not served. */
  shortfallDays: number;
  /** Amount to pay, rounded to the nearest rupee or unit. */
  amount: number;
  dailyRate: number;
};

const DAY_MS = 86_400_000;
const ISO_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Parse "YYYY-MM-DD" to a UTC timestamp, or null when invalid. */
export function parseIsoDate(value: string): number | null {
  const match = ISO_RE.exec(value);
  if (!match) return null;
  const [, y, m, d] = match.map(Number);
  const time = Date.UTC(y, m - 1, d);
  const date = new Date(time);
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) {
    return null;
  }
  return time;
}

export function toIsoDate(time: number): string {
  return new Date(time).toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number): string {
  const time = parseIsoDate(iso);
  if (time === null) throw new Error(`Invalid date: ${iso}`);
  return toIsoDate(time + days * DAY_MS);
}

/** Add calendar months, clamping to the month's last day (31 Jan + 1 month = 28/29 Feb). */
export function addMonths(iso: string, months: number): string {
  const time = parseIsoDate(iso);
  if (time === null) throw new Error(`Invalid date: ${iso}`);
  const date = new Date(time);
  const targetMonth = date.getUTCMonth() + months;
  const lastDay = new Date(Date.UTC(date.getUTCFullYear(), targetMonth + 1, 0)).getUTCDate();
  return toIsoDate(
    Date.UTC(date.getUTCFullYear(), targetMonth, Math.min(date.getUTCDate(), lastDay))
  );
}

/** Whole days from a to b (positive when b is later). */
export function daysBetween(a: string, b: string): number {
  const ta = parseIsoDate(a);
  const tb = parseIsoDate(b);
  if (ta === null || tb === null) throw new Error("Invalid date");
  return Math.round((tb - ta) / DAY_MS);
}

/** 0 = Sunday … 6 = Saturday. */
export function weekday(iso: string): number {
  const time = parseIsoDate(iso);
  if (time === null) throw new Error(`Invalid date: ${iso}`);
  return new Date(time).getUTCDay();
}

function isWorkingDay(iso: string, saturdayIsWorking: boolean, holidays: Set<string>): boolean {
  const day = weekday(iso);
  if (day === 0) return false;
  if (day === 6 && !saturdayIsWorking) return false;
  return !holidays.has(iso);
}

function countWorkingDays(
  start: string,
  end: string,
  saturdayIsWorking: boolean,
  holidays: Set<string>
): number {
  let count = 0;
  for (let day = start; day <= end; day = addDays(day, 1)) {
    if (isWorkingDay(day, saturdayIsWorking, holidays)) count += 1;
  }
  return count;
}

/** Upper bound for the notice length so a typo cannot hang the browser. */
export const MAX_NOTICE_DAYS = 730;

export function validateNotice(input: NoticeInput): string | null {
  if (parseIsoDate(input.resignationDate) === null) return "Pick a valid resignation date.";
  if (!Number.isFinite(input.noticeLength) || input.noticeLength <= 0) {
    return "Notice length must be more than zero.";
  }
  if (!Number.isInteger(input.noticeLength)) return "Use a whole number for the notice length.";
  const asDays =
    input.unit === "days" ? input.noticeLength : input.unit === "weeks" ? input.noticeLength * 7 : input.noticeLength * 31;
  if (asDays > MAX_NOTICE_DAYS) return "Notice periods longer than two years are not supported.";
  return null;
}

export function calculateNotice(input: NoticeInput): NoticeResult {
  const error = validateNotice(input);
  if (error) throw new Error(error);

  const holidays = new Set(input.holidays.filter((day) => parseIsoDate(day) !== null));
  const noticeStart = input.includeResignationDay
    ? input.resignationDate
    : addDays(input.resignationDate, 1);

  let lastWorkingDay: string;

  if (input.counting === "working" && input.unit !== "months") {
    // Count N working days, starting on the notice start date.
    const target = input.unit === "weeks" ? input.noticeLength * (input.saturdayIsWorking ? 6 : 5) : input.noticeLength;
    let counted = 0;
    let day = noticeStart;
    for (;;) {
      if (isWorkingDay(day, input.saturdayIsWorking, holidays)) {
        counted += 1;
        if (counted === target) break;
      }
      day = addDays(day, 1);
    }
    lastWorkingDay = day;
  } else if (input.unit === "months") {
    // "One month" ends the day before the same date next month. When that
    // month has no such date (a start on 31 Jan), it ends on the month's last day.
    const shifted = addMonths(noticeStart, input.noticeLength);
    const clamped = Number(shifted.slice(8)) < Number(noticeStart.slice(8));
    lastWorkingDay = clamped ? shifted : addDays(shifted, -1);
  } else {
    const days = input.unit === "weeks" ? input.noticeLength * 7 : input.noticeLength;
    lastWorkingDay = addDays(noticeStart, days - 1);
  }

  return {
    lastWorkingDay,
    noticeStart,
    calendarDays: daysBetween(noticeStart, lastWorkingDay) + 1,
    workingDays: countWorkingDays(noticeStart, lastWorkingDay, input.saturdayIsWorking, holidays),
  };
}

function daysInMonth(iso: string): number {
  const time = parseIsoDate(iso);
  if (time === null) throw new Error(`Invalid date: ${iso}`);
  const date = new Date(time);
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
}

/** Notice buyout: salary for the calendar days of notice not served. */
export function calculateBuyout(input: BuyoutInput): BuyoutResult {
  const shortfallDays = Math.max(0, daysBetween(input.desiredLastDay, input.lastWorkingDay));
  const salary = Math.max(0, input.monthlySalary || 0);

  if (input.dailyRateBasis === "30") {
    const dailyRate = salary / 30;
    return { shortfallDays, amount: Math.round(dailyRate * shortfallDays), dailyRate };
  }

  // Actual days: each unserved day is priced by the length of its own month.
  let amount = 0;
  for (let i = 1; i <= shortfallDays; i += 1) {
    const day = addDays(input.desiredLastDay, i);
    amount += salary / daysInMonth(day);
  }
  const dailyRate = shortfallDays > 0 ? amount / shortfallDays : salary / daysInMonth(input.lastWorkingDay);
  return { shortfallDays, amount: Math.round(amount), dailyRate };
}

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Friday, 20 Mar 2026" — fixed English format, same on server and client. */
export function formatLongDate(iso: string): string {
  const time = parseIsoDate(iso);
  if (time === null) return iso;
  const date = new Date(time);
  return `${WEEKDAYS[date.getUTCDay()]}, ${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

/** An all-day calendar event for the last working day, as .ics text. */
export function buildIcsEvent(lastWorkingDay: string, stampIso: string): string {
  const start = lastWorkingDay.replace(/-/g, "");
  const end = addDays(lastWorkingDay, 1).replace(/-/g, "");
  const stamp = stampIso.replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//shriyashsharma.com//Notice Period Calculator//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:lwd-${start}@shriyashsharma.com`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${start}`,
    `DTEND;VALUE=DATE:${end}`,
    "SUMMARY:Last working day",
    "DESCRIPTION:Calculated with the Notice Period Calculator at https://shriyashsharma.com/tools/notice-period-calculator",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
