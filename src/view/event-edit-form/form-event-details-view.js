import { createEventOffersTemplate } from './event-offers-view.js';
import { createEventDestinationTemplate } from './event-destination-view.js';

export function createFormEventDetailsTemplate(point, destination, offersByType) {
  const offersTemplate = createEventOffersTemplate(point, offersByType);
  const destinationTemplate = createEventDestinationTemplate(destination);

  if (!offersTemplate && !destinationTemplate) {
    return '';
  }

  return `
    <section class="event__details">
      ${offersTemplate}
      ${destinationTemplate}
    </section>
  `;
}
