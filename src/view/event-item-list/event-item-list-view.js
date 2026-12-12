import AbstractView from '../../framework/view/abstract-view.js';
import { render, remove } from '../../framework/render.js';

function createEventItemListTemplate() {
  return `
    <ul class="trip-events__list">
    </ul>
  `;
}

export default class EventItemListView extends AbstractView {
  #newPointItem = null;

  get template() {
    return createEventItemListTemplate();
  }

  renderNewPointForm(form) {
    this.#newPointItem = document.createElement('li');
    this.#newPointItem.classList.add('trip-events__item');
    this.element.prepend(this.#newPointItem);
    render(form, this.#newPointItem);
  }

  removeNewPointForm(form) {
    remove(form);
    this.#newPointItem.remove();
    this.#newPointItem = null;
  }

  detach() {
    this.element.remove();
  }
}
