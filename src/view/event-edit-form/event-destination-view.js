import he from 'he';

function createPhotoTemplate(picture) {
  if (!picture.src?.trim()) {
    return '';
  }

  let photoUrl;

  try {
    photoUrl = new URL(picture.src, document.baseURI);
  } catch {
    return '';
  }

  if (photoUrl.protocol !== 'http:' && photoUrl.protocol !== 'https:') {
    return '';
  }

  const src = he.encode(photoUrl.href);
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
        <p class="event__destination-description">${he.encode(description ?? '')}</p>

        <div class="event__photos-container">
          <div class="event__photos-tape">
            ${photosTemplate}
          </div>
          </div>
    </section>
  `;
}
