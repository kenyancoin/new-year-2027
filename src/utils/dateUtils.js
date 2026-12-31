export const TARGET_YEAR = 2027;

export function pad2(value) {
  return String(Math.max(0, Math.floor(value))).padStart(2, "0");
}

export function formatDuration(ms) {
  const safe = Math.max(0, Math.floor(ms));
  const days = Math.floor(safe / 86400000);
  const hours = Math.floor((safe % 86400000) / 3600000);
  const minutes = Math.floor((safe % 3600000) / 60000);
  const seconds = Math.floor((safe % 60000) / 1000);

  return {
    days,
    hours,
    minutes,
    seconds,
    dd: pad2(days),
    hh: pad2(hours),
    mm: pad2(minutes),
    ss: pad2(seconds),
    compact: days > 0 ? `${days}d ${pad2(hours)}h ${pad2(minutes)}m` : `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`,
  };
}

export function getZonedParts(timeZone, date = new Date()) {
  try {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hour12: false,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      weekday: "short",
    });

    const parts = formatter.formatToParts(date);
    const map = {};
    for (const part of parts) {
      if (part.type !== "literal") map[part.type] = part.value;
    }

    const hour = Number(map.hour) === 24 ? 0 : Number(map.hour);
    return {
      year: Number(map.year),
      month: Number(map.month),
      day: Number(map.day),
      hour,
      minute: Number(map.minute),
      second: Number(map.second),
      weekday: map.weekday || "",
    };
  } catch {
    return {
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate(),
      hour: date.getHours(),
      minute: date.getMinutes(),
      second: date.getSeconds(),
      weekday: "",
    };
  }
}

export function getCityClock(timeZone, date = new Date()) {
  const parts = getZonedParts(timeZone, date);
  const isNewYear = parts.year >= TARGET_YEAR;

  const ampm = parts.hour >= 12 ? "PM" : "AM";
  const hour12 = parts.hour % 12 === 0 ? 12 : parts.hour % 12;
  const formattedTime = `${pad2(hour12)}:${pad2(parts.minute)}:${pad2(parts.second)} ${ampm}`;
  const formattedDate = `${parts.weekday}, ${pad2(parts.day)}/${pad2(parts.month)}/${parts.year}`;

  const msSinceMidnight =
    (parts.hour * 3600 + parts.minute * 60 + parts.second) * 1000;
  const msUntilMidnight = Math.max(0, 86400000 - msSinceMidnight);

  let statusLabel = "Counting down";
  let deltaMs = msUntilMidnight;

  if (isNewYear) {
    statusLabel = "Celebrating 2027";
    deltaMs = msSinceMidnight;
  } else if (parts.month === 12 && parts.day === 31 && msUntilMidnight <= 3600000) {
    statusLabel = "Final hour!";
    deltaMs = msUntilMidnight;
  } else if (parts.month === 12 && parts.day < 31) {
    const daysLeft = 31 - parts.day;
    deltaMs = daysLeft * 86400000 + msUntilMidnight;
  }

  return {
    ...parts,
    isNewYear,
    formattedTime,
    formattedDate,
    statusLabel,
    delta: formatDuration(deltaMs),
  };
}

export function getYearProgress(date = new Date()) {
  const start = new Date(TARGET_YEAR, 0, 1, 0, 0, 0).getTime();
  const end = new Date(TARGET_YEAR + 1, 0, 1, 0, 0, 0).getTime();
  const now = date.getTime();

  if (now <= start) {
    return { mode: "countdown", percent: 0, ...formatDuration(start - now) };
  }
  const percent = Math.min(100, Math.max(0, ((now - start) / (end - start)) * 100));
  return {
    mode: "celebrate",
    percent: Number(percent.toFixed(4)),
    ...formatDuration(now - start),
  };
}