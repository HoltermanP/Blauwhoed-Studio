import type { StyleId } from "./styles";
import { layouts } from "./layouts";

/**
 * Brochureteksten per stijl. Alleen wat uit het ontwerp blijkt: zes blokken van
 * drie lagen met houten gevels rond een groene hof, pluktuin met kas, WIJK
 * gebouw, centraal parkeren aan de rand, alzijdige blokken. Geen prijzen,
 * data of cijfers die niet vaststaan.
 */
export type StyleCopy = {
  story: [string, string];
  living: string;
  programme: string;
  /** Eén zin over de woningen voor deze doelgroep, bij elk woningtype. */
  typeLine: string;
  sfeer: string;
  closing: { title: string; text: string };
};

export const copy: Record<StyleId, StyleCopy> = {
  groen: {
    story: [
      "Buiten Gewoon Wijk ligt tussen weiland en dorp. Zes blokken van drie lagen staan los van elkaar rond een groene hof. Vanuit bijna elke woning kijk je over gras en bomen, niet tegen de buren aan.",
      "In het midden ligt de pluktuin met kas. Kinderen halen er tomaten en bonen, buren delen de oogst. De auto's staan aan de rand van de wijk; de paden zijn voor fietsen, steppen en wandelaars.",
    ],
    living:
      "Op de binnenring leren kinderen fietsen en op het plein voor het WIJK gebouw staat in de zomer de barbecue aan. Je kent de buren hier omdat je ze tegenkomt.",
    programme:
      "Gezinnen vinden hun maat in de woningen van 57, 61 en 76 m², met twee of drie slaapkamers. De kleinere typen van 30 en 46 m² houden de wijk gemengd: er wonen ook starters en ouderen.",
    typeLine:
      "Slaapkamers en woonkamer liggen aan de gevel, met uitzicht op het groen; speelruimte vind je direct voor de deur.",
    sfeer:
      "Kinderen in de pluktuin, een gezin op het balkon in de avondzon, buren op het plein. Zo kan een gewone zomerdag in de wijk eruitzien.",
    closing: {
      title: "Een wijk waar kinderen buiten spelen.",
      text: "Buiten Gewoon Wijk is gemaakt voor wie ruimte wil zonder ver van anderen te wonen. Wilt u meer weten over de woningen? Neem contact op met het projectteam.",
    },
  },
  jong: {
    story: [
      "Buiten Gewoon Wijk is een goede plek om te beginnen: 102 appartementen, van een studio van 30 m² tot een woning van 76 m², verdeeld over zes blokken rond een gedeelde hof.",
      "Het WIJK gebouw is je extra kamer. Werken, koken voor tien man, een verjaardag vieren: het kan er allemaal. Op het plein is ruimte voor een festival en de fietsen staan in de bergingen bij de hof.",
    ],
    living:
      "Zomeravonden duren hier lang. Lichtsnoeren tussen de gevels, pizza aan lange tafels, een DJ op het plein. Wat je thuis niet kwijt kunt, doe je buiten.",
    programme:
      "De kleinste woning is 30 m², de grootste 76 m². Woon je alleen, dan zijn de studio en de woning van 46 m² de voor de hand liggende keuze. Wil je meer ruimte, dan zijn er drie grotere typen.",
    typeLine:
      "Compact en slim ingedeeld, met alles op de plek waar je het verwacht.",
    sfeer:
      "Een werkochtend op het terras, bakfietsen bij de berging, een zomeravond onder de lichtsnoeren. Zo kan het leven in de wijk eruitzien.",
    closing: {
      title: "Jouw eerste eigen plek, met buren erbij.",
      text: "Wie hier begint, woont meteen in een wijk waar iets te doen is. Wilt u meer weten over de woningen? Neem contact op met het projectteam.",
    },
  },
  senioren: {
    story: [
      "Rond de groene hof staan zes blokken van drie lagen. De wijk is overzichtelijk en autoluw: auto's staan aan de rand, binnen loop je rustig.",
      "Het WIJK gebouw is de plek voor koffie, de krant of een concert. De pluktuin met kas is er voor wie graag buiten bezig is, ook als je het wat rustiger aan doet.",
    ],
    living:
      "Een wandeling over de paden, koffie bij het WIJK gebouw, een buurvrouw die de pluktuin verzorgt. De dag heeft hier een eigen ritme.",
    programme:
      "Van 30 tot 76 m². De kleinere typen van 30 en 46 m² zijn makkelijk te onderhouden; in de grotere is ruimte voor logees en kleinkinderen.",
    typeLine:
      "Rustig ingedeeld, met een lichte woonkamer aan de gevel en een balkon om buiten te zitten.",
    sfeer:
      "Koffie in de ochtendzon, een wandeling met de rollator, een concert op het plein, kleinkinderen op bezoek. Zo kan een dag hier eruitzien.",
    closing: {
      title: "Een rustige plek om thuis te zijn.",
      text: "In Buiten Gewoon Wijk woon je tussen mensen en toch in alle rust. Wilt u meer weten over de woningen? Neem contact op met het projectteam.",
    },
  },
  stadswijk: {
    story: [
      "Zes blokken, strak gezet in open polderlandschap. De houten gevels hebben een rustig ritme van ramen en balkons, en elk blok is van alle kanten even verzorgd: er is geen achterkant.",
      "Het is een ensemble. De blokken staan als gebouwen in een park, met het WIJK gebouw als middelpunt. Auto's staan aan de rand, zodat de hof vrij blijft voor wandelen, fietsen en licht.",
    ],
    living:
      "Het licht doet hier veel. Een laagstaande zon op de gevels, schaduw van de balkons, mist boven het ensemble in de ochtend. De architectuur is het mooist als het weer verandert.",
    programme:
      "Vijf typen, van 30 tot 76 m². De indeling is helder: de natte ruimtes bij de hal, de woonkamer aan het licht, de slaapkamers rustig erachter of ernaast.",
    typeLine:
      "Heldere indeling, gericht op de gevel: de woonkamer aan het licht, de rest daarachter.",
    sfeer:
      "Zonsondergang in de kozijnen, schaduwen op de gevel, een strakke entree in helder licht. Zo laat het ensemble zich zien.",
    closing: {
      title: "Architectuur waar je ook echt in woont.",
      text: "Een scherp ontworpen wijk, met ruimte eromheen. Wilt u meer weten over de woningen? Neem contact op met het projectteam.",
    },
  },
  landelijk: {
    story: [
      "Buiten Gewoon Wijk heeft iets van een erf: kleine schuren verspreid tussen de woonblokken, een moestuin in het midden, ruimte voor een lange tafel buiten. De houten gevels passen bij het landschap eromheen.",
      "Hier zet je meteen de laarzen buiten de deur. De pluktuin met kas ligt in het hart van de wijk, de fietsen staan in kleine schuren en achter de laatste huizen begint het weiland.",
    ],
    living:
      "Zo kan een dag op het erf eruitzien: ochtenddauw op de moestuinbedden, kinderen die de kippen voeren, regen op de daken, een maaltijd aan één lange tafel.",
    programme:
      "Vijf typen van 30 tot 76 m². Wie ruimte zoekt voor laarzen, gereedschap en logees kijkt naar de woningen van 61 en 76 m²; de kleinere typen zijn er voor wie het eenvoudig wil houden.",
    typeLine:
      "Een eerlijke indeling, met de woonkamer aan de gevel en een balkon met uitzicht op het land.",
    sfeer:
      "Open schuurdeuren, dauw op de bedden, een lange tafel op het erf, lichtjes tussen de bomen. Zo kan het leven hier eruitzien.",
    closing: {
      title: "Een erf om in te wonen.",
      text: "Wonen tussen hout, gras en weiland, met buren die je kent. Wilt u meer weten over de woningen? Neem contact op met het projectteam.",
    },
  },
  duurzaam: {
    story: [
      "De wijk is ontworpen met het landschap erbij. Houten gevels, een groene hof en veel ruimte voor planten en water: er hoort meer te leven dan alleen mensen.",
      "De pluktuin, de bloemrijke bermen en de bomen rond de hof geven vlinders, bijen en vogels een plek. Voor wie hier woont is dat een tuin om naar te kijken, en iets om samen te onderhouden.",
    ],
    living:
      "Regen over de hof, bijen in de berm, kinderen die insecten zoeken in het gras. Wie hier woont, ziet de seizoenen veranderen.",
    programme:
      "Vijf typen van 30 tot 76 m², voor verschillende huishoudens. Kleinere woningen gebruiken minder ruimte; de grotere bieden plek voor een gezin.",
    typeLine:
      "Licht aan de gevel, een balkon met uitzicht op het groen, en een indeling zonder verloren meters.",
    sfeer:
      "Regen over de hof, bijen op de bloei, sneeuw op de gevels, kinderen die het gras onderzoeken. Zo kan het door het jaar heen eruitzien.",
    closing: {
      title: "Een wijk die wat teruggeeft.",
      text: "Wonen met oog voor wat er om je heen leeft. Wilt u meer weten over de woningen? Neem contact op met het projectteam.",
    },
  },
};

/** Feitelijke omschrijving van een type, afgeleid uit de indeling. */
export function describeType(code: string, size: number): string {
  const bedrooms = layouts[code]?.rooms.filter((r) => r.id.startsWith("slaap")).length ?? 0;
  if (code === "PMC 12")
    return `Een studio van ${size} m²: woon- en slaapruimte met open keuken, een eigen badkamer en een balkon.`;
  const n = ["", "een", "twee", "drie"][bedrooms];
  const slaap = bedrooms === 1 ? "slaapkamer" : "slaapkamers";
  const extra = bedrooms === 3 ? "een apart toilet" : "een berging";
  return `Een appartement van ${size} m² met ${n} ${slaap}, een woonkamer met keuken, een badkamer, ${extra} en een balkon.`;
}
