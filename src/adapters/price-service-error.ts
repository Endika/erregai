// The ministry answered, but not with usable prices: unlike a rejected fetch, this is not the user's connection.
// Kept apart from api.ts so the store can tell the two without importing the fetcher.
export class PriceServiceError extends Error {}
