import Observable from '../framework/observable.js';

export default class PointsModel extends Observable {
  #points = [];
  #pointsApiService;

  constructor(pointsApiService) {
    super();
    this.#pointsApiService = pointsApiService;
  }

  getPoints() {
    return this.#points;
  }

  setPoints(points) {
    this.#points = points;
  }

  async updatePoint(point) {
    const updatedPoint = await this.#pointsApiService.updatePoint(point);

    const points = this.getPoints().map((currentPoint) =>
      currentPoint.id === updatedPoint.id ? updatedPoint : currentPoint,
    );

    this.setPoints(points);
    this._notify('update', updatedPoint);
  }

  async deletePoint(pointId) {
    await this.#pointsApiService.deletePoint(pointId);

    const points = this.getPoints().filter((point) => point.id !== pointId);
    this.setPoints(points);
    this._notify('delete');
  }

  async addPoint(point) {
    const createdPoint = await this.#pointsApiService.addPoint(point);

    this.setPoints([...this.getPoints(), createdPoint]);
    this._notify('add');
  }
}
