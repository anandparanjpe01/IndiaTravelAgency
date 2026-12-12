/**
 * Pickable options for the interactive Germany trip planner (/germany).
 * Plain data, safe to import from client components.
 * Hotel star ratings and opening times change: check before booking.
 */

export type Category =
  | "museums"
  | "squares"
  | "churches"
  | "music"
  | "restaurants"
  | "bars"
  | "hotels";

export type Pick = {
  id: string;
  name: string;
  blurb: string;
  /** Good for an 11-year-old. */
  kid: boolean;
  /** Indoors, so fine on a rainy day. */
  indoor: boolean;
  /** Involves a tower climb or a lot of stairs. */
  climb: boolean;
  /** Official website, for venues with a calendar. */
  url?: string;
};

export type CityOptions = {
  city: string;
  defaultDays: number;
} & Record<Category, Pick[]>;

export const CATEGORIES: { key: Category; label: string; icon: string }[] = [
  { key: "museums", label: "Museums", icon: "🏛️" },
  { key: "squares", label: "Town squares", icon: "⛲" },
  { key: "churches", label: "Churches", icon: "⛪" },
  { key: "music", label: "Opera and concerts", icon: "🎻" },
  { key: "restaurants", label: "Restaurants", icon: "🍽️" },
  { key: "bars", label: "Bars and breweries", icon: "🍺" },
  { key: "hotels", label: "5★ hotels", icon: "🏨" },
];

type Raw = [name: string, blurb: string, url?: string][];

// Picks that suit an 11-year-old especially well (matched by name).
const KID = [
  "Technology", "Deutsches Museum", "BMW", "Mercedes", "Porsche", "Miniatur", "Chocolate",
  "Toy Museum", "Railway", "Transport", "Senckenberg", "Aquazoo", "Glockenspiel", "Main Tower",
  "Rheinturm", "Imperial Castle", "Heidelberg Castle", "English Garden", "Gärtnerplatz",
  "Elbphilharmonie Plaza", "Maritime", "Rock-Cut", "Fischmarkt", "Curry 36",
];
// Picks with tower climbs or many stairs (matched by name or blurb).
const CLIMB = ["Climb", "steps", "tower climb", "St. Peter's Church", "Philosophers' Walk"];

function slug(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const OUTDOOR: Category[] = ["squares"];

function city(
  name: string,
  defaultDays: number,
  raw: Record<Category, Raw>,
): CityOptions {
  const out = { city: name, defaultDays } as CityOptions;
  for (const { key } of CATEGORIES) {
    out[key] = raw[key].map(([n, blurb, url]) => {
      const text = `${n} ${blurb}`;
      return {
        id: `${slug(name)}-${key}-${slug(n)}`,
        name: n,
        blurb,
        url,
        kid: KID.some((k) => text.includes(k)),
        indoor: !OUTDOOR.includes(key) && !/garden|beer garden|walk|promenade/i.test(text),
        climb: CLIMB.some((c) => text.includes(c)),
      };
    });
  }
  return out;
}

export const CITY_OPTIONS: CityOptions[] = [
  city("Berlin", 3, {
    museums: [
      ["Museum Island (Pergamon, Neues Museum)", "Five world-class museums on one island, including the Nefertiti bust."],
      ["German Historical Museum", "German history from the Middle Ages to today."],
      ["Topography of Terror", "Free exhibition on the site of the former Gestapo headquarters."],
      ["German Museum of Technology", "Trains, planes and hands-on science. Great for kids."],
    ],
    squares: [
      ["Brandenburg Gate and Pariser Platz", "Berlin's landmark gate."],
      ["Gendarmenmarkt", "Elegant square with twin churches and the Konzerthaus."],
      ["Alexanderplatz", "TV tower, world clock and shopping."],
      ["Potsdamer Platz", "Modern Berlin, the Sony Center and Berlin Wall pieces."],
    ],
    churches: [
      ["Berlin Cathedral", "Domed cathedral on Museum Island. Climb to the dome walkway."],
      ["Kaiser Wilhelm Memorial Church", "War-damaged tower kept as a memorial, with a blue-glass new church."],
      ["St. Mary's Church", "Berlin's oldest parish church still in use, by the TV tower."],
    ],
    music: [
      ["Berlin Philharmonic", "One of the world's great orchestras, in the Philharmonie.", "https://www.berliner-philharmoniker.de/en/concerts/calendar/"],
      ["Staatsoper Unter den Linden", "Opera and ballet on Berlin's grand boulevard.", "https://www.staatsoper-berlin.de/en/"],
      ["Komische Oper Berlin", "Lively, modern opera and operetta.", "https://www.komische-oper-berlin.de/en/"],
    ],
    restaurants: [
      ["Zur letzten Instanz", "One of Berlin's oldest restaurants, serving Berlin classics."],
      ["Curry 36", "The famous currywurst stand in Kreuzberg."],
      ["Markthalle Neun", "Food hall with Street Food Thursday."],
      ["Mustafa's Gemüse Kebap", "Legendary kebab stand; expect a queue."],
    ],
    bars: [
      ["Prater Garten", "Berlin's oldest beer garden, in Prenzlauer Berg."],
      ["BRLO Brwhouse", "Craft brewery built from shipping containers."],
      ["Café am Neuen See", "Lakeside beer garden in the Tiergarten."],
    ],
    hotels: [
      ["Hotel Adlon Kempinski", "Legendary hotel beside the Brandenburg Gate."],
      ["The Ritz-Carlton Berlin", "Luxury at Potsdamer Platz."],
      ["Regent Berlin", "Classic luxury by the Gendarmenmarkt."],
    ],
  }),
  city("Munich", 3, {
    museums: [
      ["Deutsches Museum", "Huge science and tech museum with hands-on rooms."],
      ["Alte Pinakothek", "Old Masters: Dürer, Rubens, Rembrandt."],
      ["Pinakothek der Moderne", "Modern art plus design: cars, chairs and gadgets."],
      ["Residenz and Treasury", "The royal palace of the Bavarian rulers."],
      ["BMW Museum and BMW Welt", "Cars past and present. Kids love it."],
    ],
    squares: [
      ["Marienplatz and the Glockenspiel", "The main square and its 11 am clock show."],
      ["Odeonsplatz", "Grand square by the Feldherrnhalle and Theatine Church."],
      ["Viktualienmarkt", "Open-air food market and beer garden."],
    ],
    churches: [
      ["Frauenkirche", "Munich's twin-domed cathedral."],
      ["St. Peter's Church", "Climb about 300 steps for the old-town view."],
      ["Asamkirche", "Tiny, dazzling baroque church."],
      ["Theatine Church", "Bright yellow baroque church on Odeonsplatz."],
    ],
    music: [
      ["Bavarian State Opera", "World-class opera and ballet, 5 minutes from Marienplatz.", "https://www.staatsoper.de/en/"],
      ["Gärtnerplatztheater", "Operetta and musicals, shorter and easy for a kid.", "https://www.gaertnerplatztheater.de/en/"],
      ["Munich Philharmonic", "Symphony concerts at the Isarphilharmonie.", "https://www.mphil.de/en/"],
    ],
    restaurants: [
      ["Weisses Bräuhaus im Tal", "Weißwurst, roast pork with dumplings, Kaiserschmarrn."],
      ["Ratskeller München", "Bavarian classics in cellars under the town hall."],
      ["Augustiner-Keller", "Roast chicken and barrel-poured Augustiner."],
      ["Dallmayr", "Famous delicatessen with a café."],
    ],
    bars: [
      ["Hofbräuhaus am Platzl", "The famous beer hall with a brass band."],
      ["Chinese Tower beer garden", "Big beer garden in the English Garden."],
      ["Löwenbräukeller", "Grand beer hall of the Löwenbräu brewery."],
      ["Paulaner am Nockherberg", "Paulaner's home beer hall and garden."],
    ],
    hotels: [
      ["Hotel Bayerischer Hof", "Grand family-run hotel near the Frauenkirche."],
      ["Mandarin Oriental Munich", "Rooftop pool with old-town views."],
      ["Hotel Vier Jahreszeiten Kempinski", "Historic luxury on Maximilianstraße."],
    ],
  }),
  city("Hamburg", 3, {
    museums: [
      ["Miniatur Wunderland", "The world's largest model railway. A must with a kid."],
      ["Kunsthalle Hamburg", "Art from the Old Masters to today."],
      ["International Maritime Museum", "Ships and sea history in an old warehouse."],
      ["Elbphilharmonie Plaza", "Free viewing deck of the famous concert hall."],
    ],
    squares: [
      ["Rathausmarkt", "The square in front of Hamburg's grand town hall."],
      ["Speicherstadt", "Red-brick warehouse district on the canals."],
      ["Jungfernstieg", "Promenade on the Inner Alster lake."],
    ],
    churches: [
      ["St. Michael's Church", "Hamburg's landmark church. Tower view of the harbor."],
      ["St. Nicholas Memorial", "War ruin with a glass lift up the spire."],
      ["St. Peter's Church", "The oldest parish church in the city center."],
    ],
    music: [
      ["Elbphilharmonie concert", "Concerts in the famous harbor concert hall.", "https://www.elbphilharmonie.de/en/whats-on"],
      ["Hamburg State Opera", "Opera and the Hamburg Ballet.", "https://www.staatsoper-hamburg.de/en/"],
    ],
    restaurants: [
      ["Fischmarkt (Sunday mornings)", "The early-morning fish market by the Elbe."],
      ["Brücke 10", "Fish sandwiches on the Landungsbrücken."],
      ["Old Commercial Room", "Classic spot for Labskaus, a sailor's dish."],
    ],
    bars: [
      ["Groeninger Privatbrauerei", "Brewpub in historic cellars near the town hall."],
      ["Altes Mädchen", "Craft beer hall in the Schanze."],
      ["Strandpauli", "Beach bar with harbor views."],
    ],
    hotels: [
      ["The Fontenay", "Modern luxury on the Outer Alster."],
      ["Hotel Atlantic Hamburg", "Grand white hotel on the Alster."],
      ["Fairmont Hotel Vier Jahreszeiten", "Classic luxury on the Inner Alster."],
    ],
  }),
  city("Frankfurt", 2, {
    museums: [
      ["Städel Museum", "One of Germany's best art museums."],
      ["Senckenberg Natural History Museum", "Dinosaur skeletons. Great for kids."],
      ["Goethe House", "Birthplace of Germany's great poet."],
      ["Main Tower viewing platform", "Skyline view from 200 meters up."],
    ],
    squares: [
      ["Römerberg", "Half-timbered old-town square and town hall."],
      ["New Old Town (Neue Altstadt)", "Rebuilt medieval lanes by the cathedral."],
      ["Hauptwache and Zeil", "Shopping street and central square."],
    ],
    churches: [
      ["Frankfurt Cathedral", "Where emperors were crowned. Climb the tower."],
      ["St. Paul's Church", "Seat of Germany's first parliament in 1848."],
    ],
    music: [
      ["Oper Frankfurt", "One of Germany's top opera houses.", "https://oper-frankfurt.de/en/"],
      ["Alte Oper", "Concerts in a grand 19th-century opera house.", "https://www.alteoper.de/en/"],
    ],
    restaurants: [
      ["Kleinmarkthalle", "Market hall with local Grüne Soße and sausages."],
      ["Adolf Wagner", "Classic Sachsenhausen apple-wine tavern."],
      ["Zum Gemalten Haus", "Apple wine and Frankfurt dishes."],
    ],
    bars: [
      ["Sachsenhausen apple-wine taverns", "Try Ebbelwoi from a stone jug."],
      ["Fichtekränzi", "Traditional apple-wine tavern."],
    ],
    hotels: [
      ["Steigenberger Frankfurter Hof", "Frankfurt's grand historic hotel."],
      ["Villa Kennedy, a Rocco Forte hotel", "Luxury villa hotel with a spa."],
      ["Jumeirah Frankfurt", "Modern luxury tower in the center."],
    ],
  }),
  city("Cologne", 2, {
    museums: [
      ["Chocolate Museum", "A sure hit with kids, with a chocolate fountain."],
      ["Museum Ludwig", "Pop art and a big Picasso collection."],
      ["Roman-Germanic Museum", "Roman Cologne, beside the cathedral."],
      ["Wallraf-Richartz Museum", "Medieval to impressionist paintings."],
    ],
    squares: [
      ["Roncalliplatz", "The square beside the cathedral."],
      ["Alter Markt", "Old-town market square near the town hall."],
      ["Rhine promenade", "Riverside walk under colorful old houses."],
    ],
    churches: [
      ["Cologne Cathedral", "Germany's most visited landmark. 533 steps up the tower."],
      ["Great St. Martin Church", "Romanesque church in the old town."],
      ["St. Ursula's Golden Chamber", "Walls covered in relics."],
    ],
    music: [
      ["Kölner Philharmonie", "Concerts beside the cathedral.", "https://www.koelner-philharmonie.de/en"],
      ["Oper Köln", "Cologne's opera company.", "https://www.oper.koeln/en"],
    ],
    restaurants: [
      ["Früh am Dom", "Himmel un Ääd and Kölsch next to the cathedral."],
      ["Peters Brauhaus", "Old-town brewhouse with Cologne dishes."],
      ["Gaffel am Dom", "Big brewhouse right by the cathedral."],
    ],
    bars: [
      ["Brauerei zur Malzmühle", "Family brewery serving Mühlen Kölsch."],
      ["Päffgen", "Classic Kölsch brewhouse on Friesenstraße."],
      ["Hellers Brauhaus", "Organic Kölsch in the university quarter."],
    ],
    hotels: [
      ["Excelsior Hotel Ernst", "Grand hotel facing the cathedral."],
      ["Hyatt Regency Cologne", "Rhine-side hotel with cathedral views."],
    ],
  }),
  city("Dresden", 2, {
    museums: [
      ["Green Vault (Grünes Gewölbe)", "Dazzling treasury of Saxon kings."],
      ["Zwinger and Old Masters Gallery", "Baroque palace with Raphael's Sistine Madonna."],
      ["Transport Museum", "Trains, cars and planes. Good for kids."],
    ],
    squares: [
      ["Neumarkt", "Rebuilt baroque square around the Frauenkirche."],
      ["Brühl's Terrace", "The \"balcony of Europe\" above the Elbe."],
      ["Altmarkt", "Market square, home of the Striezelmarkt in December."],
    ],
    churches: [
      ["Frauenkirche", "Rebuilt baroque church. Climb the dome."],
      ["Dresden Cathedral (Hofkirche)", "Royal church with a famous Silbermann organ."],
    ],
    music: [
      ["Semperoper", "Dresden's famous opera house, home of the Staatskapelle.", "https://www.semperoper.de/en.html"],
    ],
    restaurants: [
      ["Pulverturm", "Saxon food in vaulted cellars by the Frauenkirche."],
      ["Sophienkeller", "Medieval-themed cellar restaurant."],
      ["Pfunds Molkerei", "Famous for its hand-painted tiles; buy milk and cheese."],
    ],
    bars: [
      ["Watzke Brauereiausschank am Goldenen Reiter", "Brewery taproom by the Golden Rider statue."],
      ["Brauhaus am Waldschlösschen", "Brewery with a terrace over the Elbe."],
    ],
    hotels: [
      ["Hotel Taschenbergpalais Kempinski", "Baroque palace hotel beside the Zwinger."],
    ],
  }),
  city("Heidelberg", 1, {
    museums: [
      ["Heidelberg Castle and German Pharmacy Museum", "Castle ruins with the giant wine barrel."],
      ["Kurpfälzisches Museum", "City history and art in a baroque palace."],
      ["Student Prison (Studentenkarzer)", "Graffiti from 19th-century students."],
    ],
    squares: [
      ["Marktplatz", "Old-town square by the Church of the Holy Spirit."],
      ["Old Bridge", "Stone bridge over the Neckar with the bridge monkey."],
      ["Philosophers' Walk", "Hillside path with the best castle view."],
    ],
    churches: [
      ["Church of the Holy Spirit", "Gothic church on the Marktplatz."],
      ["Jesuit Church", "Baroque church in the old town."],
    ],
    music: [
      ["Theater und Orchester Heidelberg", "Opera, theater and concerts in the old town.", "https://www.theaterheidelberg.de/"],
    ],
    restaurants: [
      ["Zum Roten Ochsen", "Historic student tavern since 1703."],
      ["Schnitzelbank", "Cozy wine tavern known for schnitzel."],
    ],
    bars: [
      ["Brauhaus Vetter", "Brewpub famous for a very strong bock beer."],
      ["Kulturbrauerei Heidelberg", "Brewery and beer garden in the old town."],
    ],
    hotels: [
      ["Europäischer Hof Heidelberg", "Family-run grand hotel in the old town."],
    ],
  }),
  city("Nuremberg", 3, {
    museums: [
      ["Germanisches Nationalmuseum", "Art and history, with the world's oldest globe."],
      ["Toy Museum", "Nuremberg's toymaking history. Great for kids."],
      ["Albrecht Dürer's House", "The artist's home, with printmaking demonstrations."],
      ["DB Railway Museum", "Historic trains and model railways."],
      ["Historic Rock-Cut Cellars", "Guided tour of medieval beer cellars."],
    ],
    squares: [
      ["Hauptmarkt and Schöner Brunnen", "Turn the golden ring; noon clock show."],
      ["Imperial Castle courtyard", "Sinwell Tower view and the Deep Well."],
      ["Handwerkerhof", "Craft courtyard and Lebkuchen shops."],
    ],
    churches: [
      ["St. Lawrence Church", "Gothic church with a carved Annunciation."],
      ["St. Sebaldus Church", "Nuremberg's oldest parish church."],
      ["Frauenkirche", "Home of the mechanical clock show (Männleinlaufen)."],
    ],
    music: [
      ["Staatstheater Nürnberg Opera House", "Opera and ballet in a 1905 Art Nouveau building.", "https://www.staatstheater-nuernberg.de/en"],
      ["Klassik Open Air", "Free summer orchestra concerts in the Luitpoldhain park.", "https://klassikopenair.nuernberg.de/en/"],
    ],
    restaurants: [
      ["Zum Gulden Stern", "Beechwood-grilled Nuremberg bratwursts."],
      ["Bratwursthäusle", "Bratwursts by St. Sebaldus church."],
      ["Heilig-Geist-Spital", "Franconian dishes in a medieval hospital over the river."],
    ],
    bars: [
      ["Hausbrauerei Altstadthof", "Nuremberg Rotbier and Schäufele."],
      ["Barfüßer brewery", "Own beer in a huge vaulted cellar."],
      ["Schanzenbräu Schankwirtschaft", "Local craft brewery in Gostenhof."],
    ],
    hotels: [
      ["Le Méridien Grand Hotel Nürnberg", "Historic grand hotel opposite the main station."],
    ],
  }),
  city("Düsseldorf", 4, {
    museums: [
      ["K20 art museum", "Picasso, Klee, Matisse and Warhol."],
      ["Kunstpalast", "Art museum by the Rhine."],
      ["Aquazoo Löbbecke Museum", "Aquarium and natural history. Good for kids."],
      ["Rheinturm", "TV tower with a city view."],
    ],
    squares: [
      ["Burgplatz and the Rhine promenade", "Schlossturm and river steps at sunset."],
      ["Königsallee (the Kö)", "Canal-side boulevard of luxury shops."],
      ["Marktplatz", "Old-town square with the town hall and Jan Wellem statue."],
      ["MedienHafen", "Crooked Gehry buildings on the harbor."],
    ],
    churches: [
      ["St. Lambertus Basilica", "Old-town church with a famous twisted spire."],
      ["St. Andreas Church", "Baroque church in the Altstadt."],
    ],
    music: [
      ["Deutsche Oper am Rhein", "Opera and ballet at the edge of the Altstadt.", "https://operamrhein.de/en/"],
      ["Tonhalle", "Symphony concerts in a domed hall on the Rhine.", "https://www.tonhalle.de/en/"],
    ],
    restaurants: [
      ["Brauerei Schumacher (Oststraße)", "Rheinischer Sauerbraten and Altbier since 1838."],
      ["Im Füchschen", "Pork knuckle, sauerbraten and Altbier ice cream."],
      ["Brauerei Zum Schiffchen", "Historic old-town brewhouse."],
    ],
    bars: [
      ["Uerige", "The most famous Altbier brewery. Waiters keep refilling."],
      ["Brauerei Kürzer", "Modern Altbier brewery on Kurze Straße."],
      ["Zum Schlüssel", "Gatzweiler Altbier in the heart of the Altstadt."],
    ],
    hotels: [
      ["Breidenbacher Hof", "Luxury hotel on the Königsallee."],
      ["Steigenberger Icon Parkhotel", "Classic grand hotel by the Hofgarten."],
    ],
  }),
  city("Stuttgart", 2, {
    museums: [
      ["Mercedes-Benz Museum", "130 years of cars. A kid favorite."],
      ["Porsche Museum", "Sports cars in a striking modern building."],
      ["Staatsgalerie", "Art from the Middle Ages to today."],
    ],
    squares: [
      ["Schlossplatz", "Grand central square by the New Palace."],
      ["Marktplatz", "Market square by the town hall."],
      ["Schillerplatz", "Historic square with the Schiller statue."],
    ],
    churches: [
      ["Stiftskirche", "Stuttgart's main church, by Schillerplatz."],
    ],
    music: [
      ["Stuttgart State Opera", "Opera and the Stuttgart Ballet.", "https://www.staatsoper-stuttgart.de/en/"],
    ],
    restaurants: [
      ["Markthalle Stuttgart", "Art Nouveau market hall with food stalls."],
      ["Weinstube Klösterle", "Swabian dishes in one of the oldest buildings in town."],
      ["Stuttgarter Stäffele", "Maultaschen and Swabian classics."],
    ],
    bars: [
      ["Calwer-Eck-Bräu", "Brewpub in the center."],
      ["Schlossgartenbrauerei", "Beer garden in the palace gardens."],
    ],
    hotels: [
      ["Steigenberger Graf Zeppelin", "Grand hotel opposite the main station."],
    ],
  }),
];
