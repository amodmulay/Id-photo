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
}

export const countries = data as CountrySpec[];
