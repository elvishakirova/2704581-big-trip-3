import AbstractView from '../framework/view/abstract-view.js';
import { SortType } from '../const.js';

function createSortTemplate() {
  return `
    <form class="trip-events__trip-sort  trip-sort" action="#" method="get">
      <div class="trip-sort__item  trip-sort__item--day">
        <input id="${SortType.DAY}" class="trip-sort__input  visually-hidden" type="radio" name="trip-sort" value="${SortType.DAY}" checked>
        <label class="trip-sort__btn" for="${SortType.DAY}">Day</label>
      </div>

      <div class="trip-sort__item  trip-sort__item--event">
        <input id="${SortType.EVENT}" class="trip-sort__input  visually-hidden" type="radio" name="trip-sort" value="${SortType.EVENT}" disabled>
        <label class="trip-sort__btn" for="${SortType.EVENT}">Event</label>
      </div>

      <div class="trip-sort__item  trip-sort__item--time">
        <input id="${SortType.TIME}" class="trip-sort__input  visually-hidden" type="radio" name="trip-sort" value="${SortType.TIME}">
        <label class="trip-sort__btn" for="${SortType.TIME}">Time</label>
      </div>

      <div class="trip-sort__item  trip-sort__item--price">
        <input id="${SortType.PRICE}" class="trip-sort__input  visually-hidden" type="radio" name="trip-sort" value="${SortType.PRICE}">
        <label class="trip-sort__btn" for="${SortType.PRICE}">Price</label>
      </div>

      <div class="trip-sort__item  trip-sort__item--offer">
        <input id="${SortType.OFFER}" class="trip-sort__input  visually-hidden" type="radio" name="trip-sort" value="${SortType.OFFER}" disabled>
        <label class="trip-sort__btn" for="${SortType.OFFER}">Offers</label>
      </div>
    </form>
  `;
}

export default class SortView extends AbstractView {
  get template() {
    return createSortTemplate();
  }

  detach() {
    this.element.remove();
  }

  setActiveSort(sortType) {
    this.element.querySelector(`#${sortType}`).checked = true;
  }

  setSortChangeHandler(callback) {
    this.element.addEventListener('change', (evt) => {
      if (evt.target.matches('.trip-sort__input')) {
        callback(evt.target.value);
      }
    });
  }
}
