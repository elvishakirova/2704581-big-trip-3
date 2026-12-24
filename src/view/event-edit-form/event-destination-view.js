import he from 'he';

function createPhotoTemplate(picture) {
  if (!picture.src?.trim()) {
    return '';
  }

  const src = he.encode(picture.src);
  const alt = he.encode(picture.description ?? '');

  return `<img class="event__photo" src="${src}" alt="${alt}">`;
}

export function createEventDestinationTemplate(destination) {
  const {description = '', pictures = []} = destination ?? {};

  const photosTemplate = pictures.map(createPhotoTemplate).join('');

  if (!description && !photosTemplate) {
    return '';
  }

  return `
    <section class="event__section  event__section--destination">
      <h3 class="event__section-title  event__section-title--destination">Destination</h3>
      ${description ? `<p class="event__destination-description">${he.encode(description)}</p>` : ''}
      ${photosTemplate ? `
        <div class="event__photos-container">
          <div class="event__photos-tape">
            ${photosTemplate}
          </div>
        </div>` : ''}
    </section>
  `;
}
