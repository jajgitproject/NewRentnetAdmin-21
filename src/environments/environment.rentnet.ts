/**
 * Rentnet production hosts. Build with:
 *   npm run build:rentnet
 * The existing Eco production build remains `npm run build:prod`.
 */
export const environment = {
  production: true,
  /** Legacy single URL — kept for any code still referencing `apiUrl`. */
  apiUrl: 'https://prodapi.rentneterp.com/',
  BaseURL: 'https://prodapi.rentneterp.com/',
  ImageURL: 'https://prodapi.rentneterp.com/',
  FormURL: 'https://prodconnect.rentneterp.com/#',
  UnlockEmployeeUrl: 'https://prodconnect.rentneterp.com/',
  googleMapsApiKey: 'AIzaSyAFoLcbOuZfbGJGCdlazGXZbOCYr8dW76c',
};
