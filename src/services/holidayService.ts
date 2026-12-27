import type { HolidayApiItem, HolidayItem } from "../types/holiday";

const API_BASE_URL = "https://date.nager.at/api/v3/PublicHolidays";
const COUNTRY_CODE = "ID";

/**
 * Custom async function.
 * Mengambil data hari libur dari External API menggunakan fetch().
 * fetch() adalah fungsi asynchronous bawaan (pre-built) JavaScript.
 */
export async function fetchNationalHolidays(
  year: number = new Date().getFullYear()
): Promise<HolidayItem[]> {
  const response = await fetch(`${API_BASE_URL}/${year}/${COUNTRY_CODE}`);

  if (!response.ok) {
    throw new Error(`Server API memberikan status ${response.status}.`);
  }

  const responseData: unknown = await response.json();

  if (!Array.isArray(responseData)) {
    throw new Error("Format data dari API tidak sesuai.");
  }

  const apiData = responseData as HolidayApiItem[];

  // Mengubah setiap data API menjadi Object HolidayItem sesuai Interface.
  const holidayObjects: HolidayItem[] = apiData.map((item, index) => ({
    id: `${item.date}-${index}`,
    date: item.date,
    localName:
      item.localName?.trim() || item.name?.trim() || "Nama hari libur tidak tersedia",
    name:
      item.name?.trim() || item.localName?.trim() || "Nama internasional tidak tersedia",
    countryCode: item.countryCode || COUNTRY_CODE,
    isGlobal: item.global,
    types: Array.isArray(item.types) ? item.types : [],
  }));

  return holidayObjects;
}

/**
 * Custom Promise function untuk memperlihatkan penggunaan resolve() dan reject().
 * resolve() dipanggil jika proses pengambilan data berhasil.
 * reject() dipanggil jika proses pengambilan data gagal.
 */
export function getNationalHolidays(
  year: number = new Date().getFullYear()
): Promise<HolidayItem[]> {
  return new Promise<HolidayItem[]>((resolve, reject) => {
    fetchNationalHolidays(year)
      .then((holidayObjects) => {
        resolve(holidayObjects);
      })
      .catch((error: unknown) => {
        reject(error);
      });
  });
}
