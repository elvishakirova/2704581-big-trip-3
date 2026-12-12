import AbstractView from '../../framework/view/abstract-view.js';
import { humanizePointDate, humanizePointTime, getPointDuration } from '../../utils/utils.js';
import he from 'he';

function createOfferTemplate(offer) {
  return `
    <li class="event__offer">
      <span class="event__offer-title">${he.encode(offer.title)}</span>
      &plus;&euro;&nbsp;
      <span class="event__offer-price">${he.encode(String(offer.price))}</span>
    </li>
  `;
}

function createEventItemTemplate(point, destination, offersByType) {
  const { dateFrom, dateTo, isFavorite } = point;

  const date = humanizePointDate(dateFrom);
  const startTime = humanizePointTime(dateFrom);
  const endTime = humanizePointTime(dateTo);
  const duration = getPointDuration(dateFrom, dateTo);

  const favoriteClassName = isFavorite
    ? 'event__favorite-btn event__favorite-btn--active'
    : 'event__favorite-btn';

  const availableOffers = offersByType?.offers ?? [];
  const selectedOffers = availableOffers.filter((offer) =>
    point.offers.includes(offer.id),
  );

  const offersTemplate = selectedOffers.map(createOfferTemplate).join('');

  return `
    <li class="trip-events__item">
      <div class="event">
        <time class="event__date" datetime="${he.encode(dateFrom)}">${date}</time>
          <div class="event__type">
            <img class="event__type-icon" width="42" height="42" src="img/icons/${encodeURIComponent(point.type)}.png" alt="Event type icon">
          </div>
          <h3 class="event__title">${he.encode(point.type)} ${he.encode(destination.name)}</h3>
          <div class="event__schedule">
            <p class="event__time">
              <time class="event__start-time" datetime="${he.encode(dateFrom)}">${startTime}</time>
              &mdash;
              <time class="event__end-time" datetime="${he.encode(dateTo)}">${endTime}</time>
            </p>
            <p class="event__duration">${duration}</p>
          </div>
          <p class="event__price">
          &euro;&nbsp;<span class="event__price-value">${he.encode(String(point.basePrice))}</span>
          </p>
          <h4 class="visually-hidden">Offers:</h4>
          <ul class="event__selected-offers">
            ${offersTemplate}
          </ul>
          <button class="${favoriteClassName}" type="button">
            <span class="visually-hidden">Add to favorite</span>
            <svg class="event__favorite-icon" width="28" height="28" viewBox="0 0 28 28">
              <path d="M14 21l-8.22899 4.3262 1.57159-9.1631L.685209 9.67376 9.8855 8.33688 14 0l4.1145 8.33688 9.2003 1.33688-6.6574 6.48934 1.5716 9.1631L14 21z"/>
            </svg>
          </button>
          <button class="event__rollup-btn" type="button">
            <span class="visually-hidden">Open event</span>
          </button>
      </div>
    </li>
  `;
}

export default class EventItemView extends AbstractView {
  #point = null;
  #destination = null;
  #offersByType = null;

  constructor({point, destination, offersByType}) {
    super();
    this.#point = point;
    this.#destination = destination;
    this.#offersByType = offersByType;
  }

  get template() {
    return createEventItemTemplate(this.#point, this.#destination, this.#offersByType);
  }

  shakeIfConnected() {
    if (this.element.isConnected) {
      this.shake();
    }
  }

  setEditClickHandler(callback) {
    this.element.querySelector('.event__rollup-btn').addEventListener('click', callback);
  }

  setFavoriteClickHandler(callback) {
    this.element.querySelector('.event__favorite-btn').addEventListener('click', callback);
  }
}
