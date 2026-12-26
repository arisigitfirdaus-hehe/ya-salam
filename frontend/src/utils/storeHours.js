export const STORE_OPEN_HOUR = 8;
export const STORE_CLOSE_HOUR = 22;
export const STORE_HOURS_LABEL = "08.00 – 22.00";

const jakartaTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Jakarta",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function getJakartaMinutes(date = new Date()) {
  const parts = jakartaTimeFormatter.formatToParts(date);
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? 0);
  const minute = Number(parts.find((part) => part.type === "minute")?.value ?? 0);
  return hour * 60 + minute;
}

export function isStoreOpenAt(date = new Date()) {
  const minutes = getJakartaMinutes(date);
  return (
    minutes >= STORE_OPEN_HOUR * 60 &&
    minutes < STORE_CLOSE_HOUR * 60
  );
}
