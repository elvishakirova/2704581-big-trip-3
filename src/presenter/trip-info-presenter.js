import { render, remove, RenderPosition } from '../framework/render.js';
import TripInfoView from '../view/header/trip-info-view.js';

const MAX_CITIES_IN_TITLE = 3;

export default class TripInfoPresenter {
  #tripInfoView = null;
  #tripContainer;
  #pointsModel;
  #destinationsModel;
  #offersModel;

  constructor({ tripContainer, pointsModel, destinationsModel, offersModel }) {
    this.#tripContainer = tripContainer;
    this.#pointsModel = pointsModel;
    this.#destinationsModel = destinationsModel;
    this.#offersModel = offersModel;
  }

  init() {
    this.#pointsModel.addObserver(this.#renderTripInfo);
    this.#renderTripInfo();
  }

  #getTripRoute(points) {
    const destinations = this.#destinationsModel.destinations;

    const cities = points
      .map((point) => destinations.find((item) => item.id === point.destination)?.name ?? 'Unknown')
      .filter((city, index, names) => city !== names[index - 1]);

    const title = cities.length > MAX_CITIES_IN_TITLE
      ? `${cities[0]} … ${cities[cities.length - 1]}`
      : cities.join(' — ');

    const dateFormat = { day: 'numeric', month: 'short', timeZone: 'UTC' };
    const dates = [points[0].dateFrom, points[points.length - 1].dateTo]
      .map((date) => new Date(date).toLocaleDateString('en-GB', dateFormat))
      .join(' — ');

    return { title, dates };
  }

  #getTripCost(points) {
    const offersByType = this.#offersModel.offers;

    return points.reduce((total, point) => {
      const availableOffers = offersByType.find((item) => item.type === point.type)?.offers ?? [];
      const offersCost = availableOffers
        .filter((offer) => point.offers.includes(offer.id))
        .reduce((sum, offer) => sum + offer.price, 0);

      return total + point.basePrice + offersCost;
    }, 0);
  }

  #renderTripInfo = () => {
    remove(this.#tripInfoView);
    this.#tripInfoView = null;

    const points = [...this.#pointsModel.points].sort(
      (a, b) => Date.parse(a.dateFrom) - Date.parse(b.dateFrom),
    );

    if (points.length === 0) {
      return;
    }

    const { title, dates } = this.#getTripRoute(points);
    const cost = this.#getTripCost(points);

    this.#tripInfoView = new TripInfoView({ title, dates, cost });
    render(this.#tripInfoView, this.#tripContainer, RenderPosition.AFTERBEGIN);
  };
}
