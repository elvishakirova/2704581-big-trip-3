import { createFormHeaderTemplate } from './form-header-view.js';
import { createFormEventDetailsTemplate } from './form-event-details-view.js';
import { ButtonText, FORM_DATE_FORMAT, UserAction } from '../../const.js';
import AbstractStatefulView from '../../framework/view/abstract-stateful-view.js';
import flatpickr from 'flatpickr';
import 'flatpickr/dist/flatpickr.min.css';

function createFormTemplate(
  point,
  destination,
  offersByType,
  destinations,
  isNew,
) {
  return `
    <li class="trip-events__item">
      <form class="event event--edit" action="#" method="post">
        ${createFormHeaderTemplate(point, destination, destinations, isNew)}
        ${createFormEventDetailsTemplate(point, destination, offersByType)}
      </form>
    </li>
  `;
}

export default class EventEditFormView extends AbstractStatefulView {
  #destination = null;
  #offersByType = null;
  #destinations = null;
  #formSubmitHandler = null;
  #closeClickHandler = null;
  #deleteClickHandler = null;
  #offers = [];
  #datepickers = [];
  #isNew = false;

  constructor({
    point = null,
    destination = null,
    offersByType = null,
    destinations = null,
    offers = [],
    isNew = false,
  } = {}) {
    super();

    this._setState({ ...point });
    this.#destination = destination;
    this.#offersByType = offersByType;
    this.#destinations = destinations;
    this.#offers = offers;
    this.#isNew = isNew;
    this._restoreHandlers();
  }

  get template() {
    return createFormTemplate(
      this._state,
      this.#destination,
      this.#offersByType,
      this.#destinations,
      this.#isNew,
    );
  }

  get isLocked() {
    return this.element.getAttribute('aria-busy') === 'true';
  }

  _restoreHandlers() {
    this.element
      .querySelector('.event__type-group')
      .addEventListener('change', this.#onTypeChange);

    const destinationInput = this.element.querySelector('.event__input--destination');

    destinationInput.addEventListener('change', this.#onDestinationChange);
    destinationInput.addEventListener('input', (evt) => {
      evt.target.setCustomValidity('');
    });

    this.element
      .querySelector('.event__input--price')
      .addEventListener('input', this.#onPriceInput);

    this.element.addEventListener('change', this.#onOffersChange);

    if (this.#formSubmitHandler) {
      this.element.addEventListener('submit', this.#formSubmitHandler);
    }

    if (this.#closeClickHandler) {
      this.element
        .querySelector('.event__rollup-btn')
        .addEventListener('click', this.#closeClickHandler);
    }

    if (this.#deleteClickHandler) {
      this.setDeleteClickHandler(this.#deleteClickHandler);
    }

    if (this.element.isConnected) {
      this.initDatepickers();
    }
  }

  removeElement() {
    this.#destroyDatepickers();
    super.removeElement();
  }

  getPointData() {
    const { dateFrom, dateTo } = this._state;
    const price = Number(this._state.basePrice);

    if (!Number.isSafeInteger(price) || price <= 0) {
      this.shake();
      return null;
    }

    const destinationInput = this.element.querySelector(
      '.event__input--destination',
    );
    const destinationName = destinationInput.value.trim();
    const destination = this.#destinations.find(
      (item) => item.name === destinationName,
    );

    if (!destination) {
      destinationInput.setCustomValidity('Choose a destination from the list.');
      destinationInput.reportValidity();
      return null;
    }

    if (
      !dateFrom ||
      !dateTo ||
      Date.parse(dateTo) < Date.parse(dateFrom)
    ) {
      return null;
    }

    return {
      ...this._state,
      destination: destination.id,
      'basePrice': price,
    };
  }

  startRequest(action) {
    const element = this.element;

    this.#setRequestState(action);
    element.setAttribute('aria-busy', 'true');

    return (requestFailed) => {
      if (!element.isConnected) {
        return;
      }

      element.removeAttribute('aria-busy');
      this.#setRequestState();

      if (requestFailed) {
        this.shake();
      }
    };
  }

  setFormSubmitHandler(callback) {
    this.#formSubmitHandler = callback;
    this.element.addEventListener('submit', callback);
  }

  setCloseClickHandler(callback) {
    this.#closeClickHandler = callback;
    this.element
      .querySelector('.event__rollup-btn')
      .addEventListener('click', callback);
  }

  setDeleteClickHandler(callback) {
    this.#deleteClickHandler = callback;
    this.element
      .querySelector('.event__reset-btn')
      .addEventListener('click', callback);
  }

  initDatepickers() {
    const dateFields = [
      { name: 'event-start-time', stateKey: 'dateFrom' },
      { name: 'event-end-time', stateKey: 'dateTo' },
    ];

    this.#datepickers = dateFields.map(({ name, stateKey }) => {
      const input = this.element.querySelector(`[name="${name}"]`);
      const currentDate = this._state[stateKey];

      return flatpickr(input, {
        enableTime: true,
        'time_24hr': true,
        dateFormat: FORM_DATE_FORMAT,
        defaultDate: currentDate ? new Date(currentDate) : undefined,
        onChange: ([date], _dateString, picker) => {
          const isStart = stateKey === 'dateFrom';
          const otherDate = this._state[isStart ? 'dateTo' : 'dateFrom'];

          if (date && otherDate) {
            const otherTime = new Date(otherDate);
            const isInvalid = isStart ? date > otherTime : date < otherTime;

            if (isInvalid) {
              const previousDate = this._state[stateKey];
              picker.setDate(previousDate ? new Date(previousDate) : [], false);
              return;
            }
          }

          this._setState({ [stateKey]: date?.toISOString() ?? '' });
        },
      });
    });
  }

  #setRequestState(action = null) {
    const saveButton = this.element.querySelector('.event__save-btn');
    const resetButton = this.element.querySelector('.event__reset-btn');
    const isSaving = action === UserAction.ADD_POINT ||
      action === UserAction.UPDATE_POINT;

    saveButton.textContent = isSaving ? ButtonText.SAVING : ButtonText.SAVE;

    if (this.#isNew) {
      resetButton.textContent = ButtonText.CANCEL;
      return;
    }

    resetButton.textContent = action === UserAction.DELETE_POINT
      ? ButtonText.DELETING
      : ButtonText.DELETE;
  }

  #destroyDatepickers() {
    this.#datepickers.forEach((datepicker) => datepicker.destroy());
    this.#datepickers = [];
  }

  #onTypeChange = (evt) => {
    this.#offersByType = this.#offers.find(
      (offer) => offer.type === evt.target.value,
    );

    this.updateElement({
      type: evt.target.value,
      offers: [],
    });
  };

  #onDestinationChange = (evt) => {
    const destination = this.#destinations.find(
      (item) => item.name === evt.target.value,
    );

    if (!destination) {
      return;
    }

    this.#destination = destination;

    this.updateElement({
      destination: destination.id,
    });
  };

  #onPriceInput = (evt) => {
    const input = evt.target;

    if (!/^[0-9]*$/.test(input.value)) {
      input.value = String(this._state.basePrice ?? '');
      return;
    }

    this._setState({ 'basePrice': input.value });
  };

  #onOffersChange = (evt) => {
    if (!evt.target.matches('.event__offer-checkbox')) {
      return;
    }

    const checkedOffers = this.element.querySelectorAll(
      '.event__offer-checkbox:checked',
    );
    const offers = Array.from(checkedOffers, (input) =>
      input.name.slice('event-offer-'.length),
    );

    this._setState({ offers });
  };
}
