import { render, remove, RenderPosition } from '../framework/render.js';
import TripInfoView from '../view/header/trip-info-view.js';

export default class TripInfoPresenter {
  #tripInfoView = null;

  constructor({ tripContainer, pointsModel, destinationsModel, offersModel }) {
    this.tripContainer = tripContainer;
    this.pointsModel = pointsModel;
    this.destinationsModel = destinationsModel;
    this.offersModel = offersModel;
  }

  init() {
    this.pointsModel.addObserver(this.#renderTripInfo);
    this.#renderTripInfo();
  }

  #renderTripInfo = () => {
    remove(this.#tripInfoView);
    this.#tripInfoView = null;

    const points = [...this.pointsModel.getPoints()].sort(
      (a, b) => Date.parse(a.date_from) - Date.parse(b.date_from),
    );

    if (points.length === 0) {
      return;
    }

    const destinations = this.destinationsModel.getDestinations();
    const offersByType = this.offersModel.getOffers();

    const cities = points
      .map((point) => destinations.find((item) => item.id === point.destination)?.name ?? 'Unknown')
      .filter((city, index, names) => city !== names[index - 1]);

    const title = cities.length > 3
      ? `${cities[0]} … ${cities[cities.length - 1]}`
      : cities.join(' — ');

    const dateFormat = { day: 'numeric', month: 'short' };
    const dates = [points[0].date_from, points[points.length - 1].date_to]
      .map((date) => new Date(date).toLocaleDateString('en-GB', dateFormat))
      .join(' — ');

    const cost = points.reduce((total, point) => {
      const availableOffers = offersByType.find((item) => item.type === point.type)?.offers ?? [];
      const offersCost = availableOffers
        .filter((offer) => point.offers.includes(offer.id))
        .reduce((sum, offer) => sum + offer.price, 0);

      return total + point.base_price + offersCost;
    }, 0);

    this.#tripInfoView = new TripInfoView({ title, dates, cost });
    render(this.#tripInfoView, this.tripContainer, RenderPosition.AFTERBEGIN);
  };
}
