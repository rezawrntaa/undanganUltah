import { EVENT } from "../config.js";
import { byId } from "../utils/dom.js";
import { showToast } from "./toast.js";

const getAddress = () => byId("eventAddress").textContent.replace(/\s+/g, " ").trim();

function downloadCalendarFile() {
  const stamp = (date) => date.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const escape = (text) => text.replace(/[\\;,]/g, "\\$&");
  const file = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Reva Sweet 17//Invitation//EN",
    "BEGIN:VEVENT",
    "UID:reva-sweet-17@invitation",
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(EVENT.start)}`,
    `SUMMARY:${escape(EVENT.title)}`,
    `LOCATION:${escape(getAddress())}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");

  const url = URL.createObjectURL(new Blob([file], { type: "text/calendar" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "reva-sweet-17.ics";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function copyAddress() {
  try {
    await navigator.clipboard.writeText(getAddress());
    showToast("Address copied.");
  } catch {
    showToast("Could not copy. Please select the address and copy it.");
  }
}

export function initDetails() {
  byId("calendarButton").addEventListener("click", downloadCalendarFile);
  byId("copyAddress").addEventListener("click", copyAddress);
}
