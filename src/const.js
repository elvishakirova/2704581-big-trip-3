const UserAction = {
  UPDATE_POINT: 'update-point',
  DELETE_POINT: 'delete-point',
  ADD_POINT: 'add-point',
};

const FilterType = {
  EVERYTHING: 'everything',
  FUTURE: 'future',
  PRESENT: 'present',
  PAST: 'past',
};

const SortType = {
  DAY: 'sort-day',
  EVENT: 'sort-event',
  TIME: 'sort-time',
  PRICE: 'sort-price',
  OFFER: 'sort-offer',
};

const FORM_DATE_FORMAT = 'd/m/y H:i';

const UpdateType = {
  ADD: 'add',
  DELETE: 'delete',
  UPDATE: 'update',
  FILTER: 'change',
};

const ButtonText = {
  SAVE: 'Save',
  SAVING: 'Saving...',
  DELETE: 'Delete',
  DELETING: 'Deleting...',
  CANCEL: 'Cancel',
};

export { UserAction, FilterType, SortType, FORM_DATE_FORMAT, UpdateType, ButtonText };
