/**
 * Safely formats an ISO date string (YYYY-MM-DD) or Date object
 * into the Indian English format (DD/MM/YYYY).
 */
export const formatIndianDate = (dateStr: string | Date | null | undefined): string => {
  if (!dateStr) return "";
  try {
    // If it's a YYYY-MM-DD string, parse manually to prevent timezone offset shifts
    if (typeof dateStr === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      const [year, month, day] = dateStr.split("-");
      return `${day}/${month}/${year}`;
    }

    const d = typeof dateStr === "string" ? new Date(dateStr) : dateStr;
    if (isNaN(d.getTime())) return String(dateStr);

    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  } catch {
    return String(dateStr);
  }
};
