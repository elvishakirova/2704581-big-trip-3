import AbstractView from '../framework/view/abstract-view.js';
import { FilterType } from '../const.js';

const EMPTY_FILTER_MESSAGES = {
  [FilterType.EVERYTHING]: 'Click New Event to create your first point',
  [FilterType.FUTURE]: 'There are no future events now',
  [FilterType.PRESENT]: 'There are no present events now',
  [FilterType.PAST]: 'There are no past events now',
};

export default class NoPointsView extends AbstractView {
  #filter;

  constructor(filter = FilterType.EVERYTHING) {
    super();
    this.#filter = filter;
  }

  get template() {
    return `<p class="trip-events__msg">${EMPTY_FILTER_MESSAGES[this.#filter]}</p>`;
  }
}
