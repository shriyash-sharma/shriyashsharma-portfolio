import { test } from "node:test";
import assert from "node:assert/strict";

import {
  addMonths,
  buildIcsEvent,
  calculateBuyout,
  calculateNotice,
  formatLongDate,
  parseIsoDate,
  validateNotice,
  type NoticeInput,
} from "../../src/lib/tools/notice-period.ts";

const base: NoticeInput = {
  resignationDate: "2026-01-15",
  noticeLength: 90,
  unit: "days",
  counting: "calendar",
  saturdayIsWorking: false,
  includeResignationDay: false,
  holidays: [],
};

test("90 calendar days start the day after resignation", () => {
  const r = calculateNotice(base);
  assert.equal(r.noticeStart, "2026-01-16");
  assert.equal(r.lastWorkingDay, "2026-04-15");
  assert.equal(r.calendarDays, 90);
});

test("counting the resignation day as day 1 ends one day earlier", () => {
  const r = calculateNotice({ ...base, includeResignationDay: true });
  assert.equal(r.noticeStart, "2026-01-15");
  assert.equal(r.lastWorkingDay, "2026-04-14");
});

test("months end the day before the same date", () => {
  const r = calculateNotice({ ...base, noticeLength: 1, unit: "months" });
  assert.equal(r.lastWorkingDay, "2026-02-15");
  const three = calculateNotice({ ...base, noticeLength: 3, unit: "months" });
  assert.equal(three.lastWorkingDay, "2026-04-15");
});

test("a month that has no matching date ends on its last day", () => {
  // Resign 30 Jan, notice starts 31 Jan: one month ends 28 Feb (29 in a leap year).
  assert.equal(calculateNotice({ ...base, resignationDate: "2026-01-30", noticeLength: 1, unit: "months" }).lastWorkingDay, "2026-02-28");
  assert.equal(calculateNotice({ ...base, resignationDate: "2028-01-30", noticeLength: 1, unit: "months" }).lastWorkingDay, "2028-02-29");
  // Start 28 Jan: the matching date exists, so it ends the day before (27 Feb).
  assert.equal(calculateNotice({ ...base, resignationDate: "2026-01-27", noticeLength: 1, unit: "months" }).lastWorkingDay, "2026-02-27");
  // Start 1 Mar: ends 31 Mar.
  assert.equal(calculateNotice({ ...base, resignationDate: "2026-02-28", noticeLength: 1, unit: "months" }).lastWorkingDay, "2026-03-31");
});

test("month math clamps to the end of short months", () => {
  assert.equal(addMonths("2026-01-31", 1), "2026-02-28");
  assert.equal(addMonths("2028-01-31", 1), "2028-02-29");
  assert.equal(addMonths("2026-11-30", 3), "2027-02-28");
});

test("weeks are 7 calendar days each", () => {
  const r = calculateNotice({ ...base, noticeLength: 2, unit: "weeks" });
  assert.equal(r.lastWorkingDay, "2026-01-29");
  assert.equal(r.calendarDays, 14);
});

test("working days skip weekends and holidays", () => {
  // 2026-01-16 is a Friday. 5 working days: Fri 16, Mon 19, Tue 20, Wed 21, Thu 22.
  const r = calculateNotice({ ...base, noticeLength: 5, counting: "working" });
  assert.equal(r.lastWorkingDay, "2026-01-22");
  assert.equal(r.workingDays, 5);
  // Republic Day (Mon 26 Jan) as a holiday pushes 7 working days to Tue 27 Jan.
  const withHoliday = calculateNotice({
    ...base,
    noticeLength: 7,
    counting: "working",
    holidays: ["2026-01-26"],
  });
  assert.equal(withHoliday.lastWorkingDay, "2026-01-27");
});

test("six-day week counts Saturdays", () => {
  // Fri 16, Sat 17, Mon 19, Tue 20.
  const r = calculateNotice({ ...base, noticeLength: 4, counting: "working", saturdayIsWorking: true });
  assert.equal(r.lastWorkingDay, "2026-01-20");
});

test("validation rejects bad input", () => {
  assert.match(validateNotice({ ...base, resignationDate: "2026-02-30" }) ?? "", /valid/);
  assert.match(validateNotice({ ...base, noticeLength: 0 }) ?? "", /more than zero/);
  assert.match(validateNotice({ ...base, noticeLength: 1.5 }) ?? "", /whole number/);
  assert.match(validateNotice({ ...base, noticeLength: 1000 }) ?? "", /two years/);
  assert.equal(validateNotice(base), null);
  assert.throws(() => calculateNotice({ ...base, noticeLength: -1 }));
});

test("date parsing rejects impossible dates", () => {
  assert.equal(parseIsoDate("2026-13-01"), null);
  assert.equal(parseIsoDate("15/01/2026"), null);
  assert.notEqual(parseIsoDate("2028-02-29"), null);
});

test("buyout at salary / 30 per unserved day", () => {
  const r = calculateBuyout({
    lastWorkingDay: "2026-04-15",
    desiredLastDay: "2026-03-16",
    monthlySalary: 60000,
    dailyRateBasis: "30",
  });
  assert.equal(r.shortfallDays, 30);
  assert.equal(r.amount, 60000);
});

test("buyout is zero when leaving on or after the last working day", () => {
  const r = calculateBuyout({
    lastWorkingDay: "2026-04-15",
    desiredLastDay: "2026-04-20",
    monthlySalary: 60000,
    dailyRateBasis: "30",
  });
  assert.equal(r.shortfallDays, 0);
  assert.equal(r.amount, 0);
});

test("buyout on actual days prices each day by its own month", () => {
  // 28 unserved days, all in February 2026 (28 days): exactly one month's salary.
  const r = calculateBuyout({
    lastWorkingDay: "2026-02-28",
    desiredLastDay: "2026-01-31",
    monthlySalary: 56000,
    dailyRateBasis: "actual",
  });
  assert.equal(r.shortfallDays, 28);
  assert.equal(r.amount, 56000);
});

test("formatting and calendar export", () => {
  assert.equal(formatLongDate("2026-04-15"), "Wednesday, 15 Apr 2026");
  const ics = buildIcsEvent("2026-04-15", "2026-01-15T10:00:00.000Z");
  assert.match(ics, /DTSTART;VALUE=DATE:20260415/);
  assert.match(ics, /DTEND;VALUE=DATE:20260416/);
  assert.match(ics, /DTSTAMP:20260115T100000Z/);
  assert.ok(ics.includes("\r\n"));
});
