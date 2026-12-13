import { getPlace, listPlaces } from '../../../shared/places'

/** Shown when /api is down. Same table the worker serves, so the fallback matches it. */
export const demoPlaces = listPlaces()
export const demoPlace = getPlace
