import { getFilteredPoints } from '../../utils/filter.js';
import { FilterType } from '../../const.js';
import AbstractView from '../../framework/view/abstract-view.js';

function createFiltersTemplate(points) {
  const hasFuture = getFilteredPoints(points, FilterType.FUTURE).length > 0;
  const hasPresent = getFilteredPoints(points, FilterType.PRESENT).length > 0;
  const hasPast = getFilteredPoints(points, FilterType.PAST).length > 0;

  return `
    <div class="trip-controls__filters">
      <h2 class="visually-hidden">Filter events</h2>
      <form class="trip-filters" action="#" method="get">
        <div class="trip-filters__filter">
          <input id="filter-everything" class="trip-filters__filter-input visually-hidden" type="radio" name="trip-filter" value="everything" checked ${points.length === 0 ? 'disabled' : ''}>
          <label class="trip-filters__filter-label" for="filter-everything">Everything</label>
        </div>

        <div class="trip-filters__filter">
          <input id="filter-${FilterType.FUTURE}" value="${FilterType.FUTURE}" class="trip-filters__filter-input visually-hidden" type="radio" name="trip-filter" ${hasFuture ? '' : 'disabled'}>
          <label class="trip-filters__filter-label" for="filter-${FilterType.FUTURE}">Future</label>
        </div>

        <div class="trip-filters__filter">
          <input id="filter-${FilterType.PRESENT}" value="${FilterType.PRESENT}" class="trip-filters__filter-input visually-hidden" type="radio" name="trip-filter" ${hasPresent ? '' : 'disabled'}>
          <label class="trip-filters__filter-label" for="filter-${FilterType.PRESENT}">Present</label>
        </div>

        <div class="trip-filters__filter">
          <input id="filter-past" class="trip-filters__filter-input visually-hidden" type="radio" name="trip-filter" value="past" ${hasPast ? '' : 'disabled'}>
          <label class="trip-filters__filter-label" for="filter-past">Past</label>
        </div>

        <button class="visually-hidden" type="submit">Accept filter</button>
      </form>
    </div>
  `;
}

export default class FiltersView extends AbstractView {
  #points = [];
  #filterInputs;

  constructor({points}) {
    super();
    this.#points = points;
    this.#filterInputs = Object.fromEntries(
      Object.values(FilterType).map((filter) => [
        filter,
        this.element.querySelector(`#filter-${filter}`),
      ]),
    );
  }

  get template() {
    return createFiltersTemplate(this.#points);
  }

  updateAvailability(points) {
    Object.entries(this.#filterInputs).forEach(([filter, input]) => {
      input.disabled = getFilteredPoints(points, filter).length === 0;
    });
  }

  setActiveFilter(filter) {
    this.#filterInputs[filter].checked = true;
  }

  setFilterChangeHandler(callback) {
    this.element.querySelector('.trip-filters').addEventListener('change', (evt) => {
      callback(evt.target.value);
    });
  }
}
