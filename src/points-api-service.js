import ApiService from './framework/api-service.js';

export default class PointsApiService extends ApiService {
  get points() {
    return this._load({ url: 'points' })
      .then(ApiService.parseResponse)
      .then((points) => points.map(this.#adaptToClient));
  }

  get destinations() {
    return this._load({ url: 'destinations' }).then(ApiService.parseResponse);
  }

  get offers() {
    return this._load({ url: 'offers' }).then(ApiService.parseResponse);
  }

  async updatePoint(point) {
    const response = await this._load({
      url: `points/${point.id}`,
      method: 'PUT',
      body: JSON.stringify(this.#adaptToServer(point)),
      headers: new Headers({ 'Content-Type': 'application/json' }),
    });

    return this.#adaptToClient(await ApiService.parseResponse(response));
  }

  async addPoint(point) {
    const payload = this.#adaptToServer(point);
    delete payload.id;

    const response = await this._load({
      url: 'points',
      method: 'POST',
      body: JSON.stringify(payload),
      headers: new Headers({ 'Content-Type': 'application/json' }),
    });

    return this.#adaptToClient(await ApiService.parseResponse(response));
  }

  deletePoint(pointId) {
    return this._load({
      url: `points/${pointId}`,
      method: 'DELETE',
    });
  }

  #adaptToClient(point) {
    const {
      base_price: basePrice,
      date_from: dateFrom,
      date_to: dateTo,
      is_favorite: isFavorite,
      ...rest
    } = point;

    return {
      ...rest,
      basePrice,
      dateFrom,
      dateTo,
      isFavorite,
      offers: [...point.offers],
    };
  }

  #adaptToServer(point) {
    return {
      id: point.id,
      type: point.type,
      destination: point.destination,
      'base_price': point.basePrice,
      'date_from': point.dateFrom,
      'date_to': point.dateTo,
      'is_favorite': point.isFavorite,
      offers: point.offers,
    };
  }
}
