export function createItineraryService({ provider }) {
  return {
    async parseItinerary({ text, imageBase64, imageMimeType }) {
      return provider.parseItinerary({ text, imageBase64, imageMimeType });
    },
  };
}
