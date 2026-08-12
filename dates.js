export function isoDate(d) {
  return d.toISOString().slice(0, 10);
}

export function makeMealPlan(startDate = new Date()) {
  const plan = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(startDate);
    d.setDate(d.getDate() + i);
    plan.push({ date: isoDate(d), temp: "", notes: "" });
  }
  return plan;
}

export function formatDayLabel(isoStr) {
  // "2026-08-11" -> "MON 8/11"
  const d = new Date(isoStr + "T00:00:00");
  const day = d.toLocaleDateString(undefined, { weekday: "short" }).toUpperCase();
  return `${day} ${d.getMonth() + 1}/${d.getDate()}`;
}

export function isToday(isoStr) {
  return isoStr === isoDate(new Date());
}
