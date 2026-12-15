import { render, remove } from '../framework/render.js';
import { getFilteredPoints } from '../utils/filter.js';
import { FilterType, SortType, UserAction } from '../const.js';
import SortView from '../view/sort-view.js';
import EventItemListView from '../view/event-item-list/event-item-list-view.js';
import NoPointsView from '../view/no-points-view.js';
import PointPresenter from './point-presenter.js';
import EventEditFormView from '../view/event-edit-form/event-edit-form-view.js';
import UiBlocker from '../framework/ui-blocker/ui-blocker.js';

const UI_BLOCKER_DELAY_MS = 100;
const UI_BLOCKER_RELEASE_THRESHOLD_MS = 300;

export default class BoardPresenter {
  #sortComponent = new SortView();
  #pointPresenters = new Map();
  #eventListComponent = new EventItemListView();
  #currentSortType = SortType.DAY;
  #newPointForm = null;
  #noPointsComponent = null;

  #onNewPointFormToggle;
  #boardContainer;
  #offersModel;
  #destinationsModel;
  #pointsModel;
  #filterModel;
  #boardOffers;
  #boardDestinations;
  #boardPoints;

  #isRequestPending = false;
  #uiBlocker = new UiBlocker({
    lowerLimit: UI_BLOCKER_DELAY_MS,
    upperLimit: UI_BLOCKER_RELEASE_THRESHOLD_MS,
  });

  constructor({
    boardContainer,
    offersModel,
    destinationsModel,
    pointsModel,
    filterModel,
    onNewPointFormToggle,
  }) {
    this.#boardContainer = boardContainer;
    this.#offersModel = offersModel;
    this.#destinationsModel = destinationsModel;
    this.#pointsModel = pointsModel;
    this.#pointsModel.addObserver(this.#onPointsModelChange);
    this.#filterModel = filterModel;
    this.#filterModel.addObserver(this.#onFilterChange);
    this.#onNewPointFormToggle = onNewPointFormToggle;
  }

  init() {
    this.#boardOffers = [...this.#offersModel.getOffers()];
    this.#boardDestinations = [...this.#destinationsModel.getDestinations()];
    this.#sortComponent.setSortChangeHandler(this.#onSortChange);

    this.#renderBoard();
  }

  openNewPoint() {
    if (this.#newPointForm) {
      return;
    }

    if (this.#filterModel.getFilter() === FilterType.EVERYTHING) {
      this.#onFilterChange();
    } else {
      this.#filterModel.setFilter(FilterType.EVERYTHING);
    }

    if (this.#boardPoints.length === 0) {
      this.#removeNoPointsMessage();
      render(this.#eventListComponent, this.#boardContainer);
    }

    this.#newPointForm = this.#createNewPointForm();

    this.#newPointForm.setDeleteClickHandler((evt) => {
      evt.preventDefault();
      this.#renderBoard();
    });

    this.#newPointForm.setFormSubmitHandler((evt) => {
      evt.preventDefault();

      const pointData = this.#newPointForm.getPointData();

      if (pointData === null) {
        return;
      }

      this.#onPointChange(UserAction.ADD_POINT, pointData);
    });

    this.#eventListComponent.renderNewPointForm(this.#newPointForm);
    this.#newPointForm.initDatepickers();

    this.#onNewPointFormToggle(true);
    document.addEventListener('keydown', this.#onNewPointEscKeyDown);
  }

  #renderBoard() {
    this.#closeNewPoint();
    this.#clearPoints();
    this.#boardPoints = this.#getBoardPoints();

    this.#removeNoPointsMessage();

    if (this.#boardPoints.length === 0) {
      this.#sortComponent.detach();
      this.#eventListComponent.detach();
      this.#noPointsComponent = new NoPointsView(this.#filterModel.getFilter());
      render(this.#noPointsComponent, this.#boardContainer);
      return;
    }

    render(this.#sortComponent, this.#boardContainer);
    render(this.#eventListComponent, this.#boardContainer);
    this.#sortPoints();
    this.#renderPoints();
  }

  #removeNoPointsMessage() {
    remove(this.#noPointsComponent);
    this.#noPointsComponent = null;
  }

  #createNewPointForm() {
    const point = {
      type: 'flight',
      destination: null,
      dateFrom: '',
      dateTo: '',
      basePrice: 0,
      isFavorite: false,
      offers: [],
    };

    return new EventEditFormView({
      point,
      destinations: this.#boardDestinations,
      offers: this.#boardOffers,
      offersByType: this.#boardOffers.find(
        (offer) => offer.type === point.type,
      ),
      isNew: true,
    });
  }

  #closeNewPoint() {
    if (!this.#newPointForm) {
      return;
    }

    this.#eventListComponent.removeNewPointForm(this.#newPointForm);

    this.#newPointForm = null;
    this.#onNewPointFormToggle(false);
    document.removeEventListener('keydown', this.#onNewPointEscKeyDown);
  }

  #onNewPointEscKeyDown = (evt) => {
    if (evt.key === 'Escape' && !this.#isRequestPending) {
      this.#renderBoard();
    }
  };

  #renderPoints() {
    this.#boardPoints.forEach((point) => {
      const pointPresenter = new PointPresenter({
        pointContainer: this.#eventListComponent.element,
        destinations: this.#boardDestinations,
        offers: this.#boardOffers,
        onDataChange: this.#onPointChange,
        onModeChange: this.#onModeChange,
      });

      pointPresenter.init(point);

      this.#pointPresenters.set(point.id, pointPresenter);
    });
  }

  #clearPoints() {
    this.#pointPresenters.forEach((presenter) => presenter.destroy());
    this.#pointPresenters.clear();
  }

  #sortPoints() {
    switch (this.#currentSortType) {
      case SortType.DAY:
        this.#boardPoints.sort(
          (a, b) => new Date(a.dateFrom) - new Date(b.dateFrom),
        );
        break;

      case SortType.TIME:
        this.#boardPoints.sort(
          (a, b) =>
            new Date(b.dateTo) -
            new Date(b.dateFrom) -
            (new Date(a.dateTo) - new Date(a.dateFrom)),
        );
        break;

      case SortType.PRICE:
        this.#boardPoints.sort((a, b) => b.basePrice - a.basePrice);
        break;
    }
  }

  #onPointChange = async (action, point) => {
    if (this.#isRequestPending) {
      return;
    }

    let finishRequest;
    let requestFailed = false;

    this.#isRequestPending = true;
    this.#uiBlocker.block();

    try {
      finishRequest =
        action === UserAction.ADD_POINT
          ? this.#newPointForm?.startRequest(action)
          : this.#pointPresenters.get(point.id)?.startRequest(action);

      switch (action) {
        case UserAction.UPDATE_POINT:
          await this.#pointsModel.updatePoint(point);
          break;
        case UserAction.DELETE_POINT:
          await this.#pointsModel.deletePoint(point.id);
          break;
        case UserAction.ADD_POINT:
          await this.#pointsModel.addPoint(point);
          break;
      }
    } catch {
      requestFailed = true;
    } finally {
      this.#isRequestPending = false;
      this.#uiBlocker.unblock();

      finishRequest?.(requestFailed);
    }
  };

  #onPointsModelChange = (event, updatedPoint) => {
    if (event === 'delete' || event === 'add') {
      this.#renderBoard();
      return;
    }

    const pointPresenter = this.#pointPresenters.get(updatedPoint.id);

    if (pointPresenter?.isEditing) {
      this.#renderBoard();
      return;
    }

    this.#boardPoints = this.#getBoardPoints();
    this.#sortPoints();
    pointPresenter?.init(updatedPoint);
  };

  #onModeChange = () => {
    this.#closeNewPoint();
    this.#pointPresenters.forEach((presenter) => presenter.resetView());
  };

  #onSortChange = (sortType) => {
    if (this.#currentSortType === sortType) {
      return;
    }

    this.#currentSortType = sortType;

    this.#sortPoints();
    this.#clearPoints();
    this.#renderPoints();
  };

  #getBoardPoints() {
    return getFilteredPoints(
      this.#pointsModel.getPoints(),
      this.#filterModel.getFilter(),
    );
  }

  #onFilterChange = () => {
    this.#currentSortType = SortType.DAY;
    this.#sortComponent.setActiveSort(SortType.DAY);

    this.#renderBoard();
  };
}
