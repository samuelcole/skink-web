/** Where Skink's one line is: a download button, or the sample window. */
export type Place = "top" | "sample" | "bottom";

export function putLine(place: Place) {
  document.documentElement.dataset.line = place;
}
