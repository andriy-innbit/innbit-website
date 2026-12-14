import type { Localized } from "./types";

export interface CountryDisposalProcess {
  /** ISO-3166-1 alpha-2-ish country code used by the routing locale. */
  country: "at" | "de" | "fr";
  /** Whether a real disposal process exists for this country yet. */
  available: boolean;
  countryName: Localized;
  /** The shipping/logistics company whose label is used, e.g. "DHL". */
  labelProvider: Localized;
  /** The accompanying paperwork's name, e.g. "Begleitschein". */
  documentName: Localized;
  intro: Localized;
  steps: Localized<string[]>;
}

export const countries: CountryDisposalProcess[] = [
  {
    country: "at",
    available: true,
    countryName: { en: "Austria", de: "Österreich" },
    labelProvider: { en: "Österreichische Post", de: "Österreichische Post" },
    documentName: { en: "Begleitschein", de: "Begleitschein" },
    intro: {
      en: "In Austria, disposal of practice equipment and waste is organised through a prepaid Österreichische Post shipping label together with a Begleitschein - the standard Austrian/German consignment note for hazardous and special waste that accompanies the shipment.",
      de: "In Österreich wird die Entsorgung von Praxisgeräten und Abfällen über ein vorfrankiertes Versandlabel der Österreichischen Post abgewickelt, begleitet von einem Begleitschein - dem in Österreich und Deutschland üblichen Übernahmeschein für gefährliche und besondere Abfälle.",
    },
    steps: {
      en: [
        "Request a Begleitschein and a prepaid Österreichische Post shipping label through the innbit account",
        "Pack the equipment or waste according to the instructions enclosed with the Begleitschein",
        "Attach the Österreichische Post label and the Begleitschein, then hand the package to any Österreichische Post branch",
        "innbit confirms receipt and issues the Entsorgungsbestätigung (disposal confirmation) once processing is complete",
      ],
      de: [
        "Begleitschein und vorfrankiertes Versandlabel der Österreichischen Post über das innbit-Konto anfordern",
        "Geräte bzw. Abfall gemäß der dem Begleitschein beiliegenden Anleitung verpacken",
        "Label der Österreichischen Post und Begleitschein anbringen und das Paket bei einer beliebigen Post-Filiale abgeben",
        "innbit bestätigt den Eingang und stellt nach Abschluss der Verarbeitung die Entsorgungsbestätigung aus",
      ],
    },
  },
  {
    country: "de",
    available: true,
    countryName: { en: "Germany", de: "Deutschland" },
    labelProvider: { en: "DHL", de: "DHL" },
    documentName: { en: "DHL shipping label", de: "DHL-Versandlabel" },
    intro: {
      en: "In Germany, disposal runs through a prepaid DHL shipping label instead - Germany's own waste-documentation convention is simpler than Austria's, so no Begleitschein is required here; the DHL label and innbit's own confirmation are sufficient.",
      de: "In Deutschland läuft die Entsorgung stattdessen über ein vorfrankiertes DHL-Versandlabel - die deutsche Entsorgungsdokumentation ist einfacher als die österreichische und kommt ohne ein zusätzliches Übergabedokument aus; das DHL-Label und die Bestätigung von innbit genügen.",
    },
    steps: {
      en: [
        "Order a prepaid DHL shipping label through the innbit account",
        "Pack the equipment or waste according to the enclosed transport instructions",
        "Attach the DHL label and hand the package to any DHL drop-off point or your regular carrier pickup",
        "innbit confirms receipt and issues the Entsorgungsbestätigung (disposal confirmation) once processing is complete",
      ],
      de: [
        "Vorfrankiertes DHL-Versandlabel über das innbit-Konto bestellen",
        "Geräte bzw. Abfall gemäß beiliegender Transportanleitung verpacken",
        "DHL-Label anbringen und das Paket bei einer DHL-Annahmestelle abgeben oder von der regulären Abholung mitnehmen lassen",
        "innbit bestätigt den Eingang und stellt nach Abschluss der Verarbeitung die Entsorgungsbestätigung aus",
      ],
    },
  },
  {
    country: "fr",
    available: false,
    countryName: { en: "France", de: "Frankreich" },
    labelProvider: { en: "", de: "" },
    documentName: { en: "", de: "" },
    intro: {
      en: "The disposal process for France is not available yet. We are working on bringing innbit's disposal workflow to French practices - check back soon.",
      de: "Der Entsorgungsprozess für Frankreich ist noch nicht verfügbar. Wir arbeiten daran, den innbit-Entsorgungsprozess auch französischen Praxen anzubieten - schauen Sie bald wieder vorbei.",
    },
    steps: { en: [], de: [] },
  },
];

export function getCountryProcess(
  country: string,
): CountryDisposalProcess | undefined {
  return countries.find((entry) => entry.country === country);
}
