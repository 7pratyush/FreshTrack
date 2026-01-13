export const formatDate = (rawDate) => {
  if (!rawDate) return '';
  const day = String(rawDate.getDate()).padStart(2, '0');
  const month = String(rawDate.getMonth() + 1).padStart(2, '0');
  const year = rawDate.getFullYear();
  return `${day}/${month}/${year}`;
};

export const parseDate = (dateString) => {
  if (!dateString || !dateString.includes('/')) {
    return new Date(); // Fallback to today
  }
  const [day, month, year] = dateString.split('/');
  return new Date(year, parseInt(month) - 1, day);
};