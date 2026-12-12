import he from 'he';

function createOfferTemplate(offer, selectedOffers) {
  const offerId = he.encode(String(offer.id));
  const isChecked = selectedOffers.includes(offer.id) ? 'checked' : '';

  return `
    <div class="event__offer-selector">
      <input class="event__offer-checkbox visually-hidden"
        id="event-offer-${offerId}"
        type="checkbox"
        name="event-offer-${offerId}"
        ${isChecked}>
      <label class="event__offer-label" for="event-offer-${offerId}">
        <span class="event__offer-title">${he.encode(offer.title)}</span>
        &plus;&euro;&nbsp;
        <span class="event__offer-price">${he.encode(String(offer.price))}</span>
      </label>
    </div>
  `;
}

export function createEventOffersTemplate(point, offersByType) {
  const selectedOffers = point?.offers ?? [];
  const availableOffers = offersByType?.offers ?? [];

  const offersTemplate = availableOffers
    .map((offer) => createOfferTemplate(offer, selectedOffers))
    .join('');

  if (availableOffers.length === 0) {
    return '';
  }

  return `
    <section class="event__section event__section--offers">
      <h3 class="event__section-title event__section-title--offers">Offers</h3>

      <div class="event__available-offers">
        ${offersTemplate}
      </div>
    </section>
  `;
}

