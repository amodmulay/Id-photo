import data from "./countries.json";

export interface CountrySpec {
  id: string;
  name: string;
  widthMm: number;
  heightMm: number;
  headMinMm: number;
  headMaxMm: number;
  eyeLineFromBottomMm?: [number, number];
  background: string;
  dpi: number;
  /** Shown under the size facts: what the photo is not valid for, or that the size is only customary. */
  note?: string;
}

export const countries = data as CountrySpec[];
