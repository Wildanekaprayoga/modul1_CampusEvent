/** Bentuk data asli yang dikirim oleh Nager.Date API v3. */
export interface HolidayApiItem {
  date: string;
  localName: string | null;
  name: string | null;
  countryCode: string | null;
  global: boolean;
  types: string[] | null;
}

/** Object yang dipakai dan ditampilkan oleh halaman CampusEvent. */
export interface HolidayItem {
  id: string;
  date: string;
  localName: string;
  name: string;
  countryCode: string;
  isGlobal: boolean;
  types: string[];
}
