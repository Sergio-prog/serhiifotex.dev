export function isSnowSeason(date: Date) {
  const month = date.getMonth() + 1;
  const day = date.getDate();

  return (month === 12 && day >= 5) || month === 1 || (month === 2 && day <= 20);
}
