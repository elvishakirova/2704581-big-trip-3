import Observable from '../framework/observable.js';
import { FilterType } from '../const.js';

export default class FilterModel extends Observable {
  #filter = FilterType.EVERYTHING;

  getFilter() {
    return this.#filter;
  }

  setFilter(filter) {
    if (this.#filter === filter) {
      return;
    }

    this.#filter = filter;
    this._notify('change', filter);
  }
}
