export interface GuestFormData {
  jmeno: string;
  prijmeni: string;
  datum_narozeni: string;
  statni_obcanstvi: string;
  cislo_dokladu: string;
  cislo_viza: string;
  bydliste_stat: string;
  bydliste_adresa: string;
  bydliste_mesto: string;
  bydliste_psc: string;
  ucel_pobytu: string;
  podpis_data: string;
}

export interface Guest {
  id: string;
  jmeno: string;
  prijmeni: string;
  email: string;
  telefon?: string;
  datum_narozeni?: string;
  statni_obcanstvi?: string;
  cislo_dokladu?: string;
  cislo_viza?: string;
  bydliste_stat?: string;
  bydliste_adresa?: string;
  bydliste_mesto?: string;
  bydliste_psc?: string;
  datum_od: string;
  datum_do: string;
  ucel_pobytu?: string;
  podpis_data?: string;
  token: string;
  status: string;
  submitted_at?: string;
  created_at: string;
  notes?: string;
}

export const UCEL_POBYTU = [
  { kod: "turistika", nazev: "Turistika", ubyport: "10" },
  { kod: "sluzebni", nazev: "Služební cesta", ubyport: "20" },
  { kod: "studium", nazev: "Studium", ubyport: "40" },
  { kod: "zdravotni", nazev: "Zdravotní", ubyport: "60" },
  { kod: "ostatni", nazev: "Ostatní", ubyport: "90" },
];

export const COUNTRIES = [
  { code: "CZE", name: "Česko" },
  { code: "SVK", name: "Slovensko" },
  { code: "DEU", name: "Německo" },
  { code: "AUT", name: "Rakousko" },
  { code: "POL", name: "Polsko" },
  { code: "FRA", name: "Francie" },
  { code: "ITA", name: "Itálie" },
  { code: "ESP", name: "Španělsko" },
  { code: "GBR", name: "Velká Británie" },
  { code: "USA", name: "USA" },
  { code: "NLD", name: "Nizozemsko" },
  { code: "BEL", name: "Belgie" },
  { code: "CHE", name: "Švýcarsko" },
  { code: "HRV", name: "Chorvatsko" },
  { code: "HUN", name: "Maďarsko" },
  { code: "ROU", name: "Rumunsko" },
  { code: "BGR", name: "Bulharsko" },
  { code: "SRB", name: "Srbsko" },
  { code: "UKR", name: "Ukrajina" },
  { code: "RUS", name: "Rusko" },
  { code: "TUR", name: "Turecko" },
  { code: "CHN", name: "Čína" },
  { code: "JPN", name: "Japonsko" },
  { code: "KOR", name: "Jižní Korea" },
  { code: "IND", name: "Indie" },
  { code: "BRA", name: "Brazílie" },
  { code: "CAN", name: "Kanada" },
  { code: "AUS", name: "Austrálie" },
];
