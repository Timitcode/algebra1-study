/**
 * Unique ids for SVG <clipPath> and <marker> elements.
 * Several SVGs share one page, so their ids must never collide.
 */
let uid = 0;
export const nextId = (prefix) => prefix + ++uid;
