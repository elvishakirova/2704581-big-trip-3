import { UpdateType } from '../const.js';
import Observable from '../framework/observable.js';

export default class PointsModel extends Observable {
  #points = [];
  #pointsApiService;

  constructor(pointsApiService) {
    super();
    this.#pointsApiService = pointsApiService;
  }

  get points() {
    return this.#points;
  }

  set points(points) {
    this.#points = points;
  }

  async updatePoint(point) {
    const updatedPoint = await this.#pointsApiService.updatePoint(point);

    this.#points = this.#points.map((currentPoint) =>
      currentPoint.id === updatedPoint.id ? updatedPoint : currentPoint,
    );

    this._notify(UpdateType.UPDATE, updatedPoint);
  }

  async deletePoint(pointId) {
    await this.#pointsApiService.deletePoint(pointId);

    this.#points = this.#points.filter((point) => point.id !== pointId);
    this._notify(UpdateType.DELETE);
  }

  async addPoint(point) {
    const createdPoint = await this.#pointsApiService.addPoint(point);

    this.#points = [...this.#points, createdPoint];
    this._notify(UpdateType.ADD);
  }
}
