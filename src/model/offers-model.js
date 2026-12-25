export default class OffersModel {
  #offers = [];

  get offers() {
    return this.#offers;
  }

  set offers(offers) {
    this.#offers = offers;
  }
}
