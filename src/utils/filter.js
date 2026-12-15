import { FilterType } from '../const.js';

export function getFilteredPoints(points, filter) {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const tomorrowStart = new Date(todayStart);
  tomorrowStart.setDate(tomorrowStart.getDate() + 1);

  switch (filter) {
    case FilterType.FUTURE:
      return points.filter((point) =>
        Date.parse(point.dateFrom) >= tomorrowStart.getTime(),
      );
    case FilterType.PRESENT:
      return points.filter((point) =>
        Date.parse(point.dateFrom) < tomorrowStart.getTime() &&
        Date.parse(point.dateTo) >= todayStart.getTime(),
      );
    case FilterType.PAST:
      return points.filter((point) =>
        Date.parse(point.dateTo) < todayStart.getTime(),
      );
    default:
      return [...points];
  }
}
