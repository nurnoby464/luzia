// Add these helper functions at the top of your file
export const formatDateForInput = (date: string | Date | null | undefined): string => {
  if (!date) return "";
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    if (isNaN(dateObj.getTime())) return "";
    return dateObj.toISOString().split("T")[0];
  } catch {
    return "";
  }
};

export const formatDateForDisplay = (date: string | Date | null | undefined): string => {
  if (!date) return "";
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    if (isNaN(dateObj.getTime())) return "";
    // Format: 20 June 2026
    return dateObj.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    // Or simple format: 20/06/2026
    // return dateObj.toLocaleDateString('en-GB');
  } catch {
    return "";
  }
};

// For staff joining date as well
// Use the same helper functions for joining_date