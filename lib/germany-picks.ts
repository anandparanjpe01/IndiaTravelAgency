/**
 * Pickable options for the interactive Germany trip planner (/germany).
 * Plain data, safe to import from client components.
 */

export type Category = "places" | "restaurants" | "bars";

export type Pick = {
  id: string;
  name: string;
  blurb: string;
  tags?: string[];
};

export type CityOptions = {
  city: string;
  days: number;
  places: Pick[];
  restaurants: Pick[];
  bars: Pick[];
};

export const CATEGORY_LABELS: Record<Category, string> = {
  places: "Places of interest",
  restaurants: "Amazing restaurants",
  bars: "Bars and breweries",
};

export const CITY_OPTIONS: CityOptions[] = [
  {
    city: "Munich",
    days: 3,
    places: [
      { id: "muc-marienplatz", name: "Marienplatz and the Glockenspiel", blurb: "The main square and its 11 am clock show. Near the hotel.", tags: ["Old town", "Kid-friendly"] },
      { id: "muc-stpeter", name: "St. Peter's tower", blurb: "About 300 steps for the best view over the old town.", tags: ["View"] },
      { id: "muc-viktualienmarkt", name: "Viktualienmarkt", blurb: "Open-air food market for grazing and gifts.", tags: ["Food", "Shopping"] },
      { id: "muc-deutsches", name: "Deutsches Museum", blurb: "Huge science and tech museum with hands-on rooms.", tags: ["Museum", "Kid-friendly"] },
      { id: "muc-englishgarden", name: "English Garden and Eisbach surfers", blurb: "Bike or stroll, watch the river surfers, rowboats in summer.", tags: ["Relaxation", "Kid-friendly"] },
      { id: "muc-residenz", name: "Residenz palace and treasury", blurb: "The royal palace of the Bavarian rulers.", tags: ["History"] },
      { id: "muc-altepinakothek", name: "Alte Pinakothek", blurb: "Old Masters: Dürer, Rubens, Rembrandt.", tags: ["Art"] },
      { id: "muc-moderne", name: "Pinakothek der Moderne", blurb: "Modern art plus a design collection of cars and gadgets.", tags: ["Art", "Kid-friendly"] },
      { id: "muc-nymphenburg", name: "Nymphenburg Palace and park", blurb: "Baroque palace with canals, swans and long gardens.", tags: ["Relaxation", "History"] },
      { id: "muc-bmw", name: "BMW Welt and Olympic Park", blurb: "Cars on show and the Olympic Tower view.", tags: ["Kid-friendly"] },
      { id: "muc-kaufinger", name: "Kaufingerstraße shopping", blurb: "Pedestrian high street of department and sports stores.", tags: ["Shopping"] },
      { id: "muc-staatsoper", name: "Bavarian State Opera", blurb: "World-class opera and ballet, 5 minutes from Marienplatz.", tags: ["Evening", "Music"] },
    ],
    restaurants: [
      { id: "muc-r-schneider", name: "Weisses Bräuhaus im Tal", blurb: "Weißwurst, roast pork with dumplings, Kaiserschmarrn.", tags: ["Bavarian"] },
      { id: "muc-r-augustinerkeller", name: "Augustiner-Keller", blurb: "Roast chicken, Leberkäse and barrel-poured Augustiner.", tags: ["Beer garden"] },
      { id: "muc-r-ratskeller", name: "Ratskeller München", blurb: "Bavarian classics in vaulted cellars under the town hall.", tags: ["Bavarian"] },
      { id: "muc-r-dallmayr", name: "Dallmayr", blurb: "Famous delicatessen with a café and food hall.", tags: ["Café", "Gifts"] },
    ],
    bars: [
      { id: "muc-b-hofbraeuhaus", name: "Hofbräuhaus am Platzl", blurb: "The famous beer hall with a brass band. Hofbräu Helles.", tags: ["Beer hall"] },
      { id: "muc-b-chinesischer", name: "Chinese Tower beer garden", blurb: "Big beer garden in the English Garden.", tags: ["Beer garden"] },
      { id: "muc-b-loewenbraeu", name: "Löwenbräukeller", blurb: "Grand beer hall of the Löwenbräu brewery.", tags: ["Beer hall"] },
      { id: "muc-b-paulaner", name: "Paulaner am Nockherberg", blurb: "Paulaner's home beer hall and garden.", tags: ["Brewery"] },
    ],
  },
  {
    city: "Nuremberg",
    days: 3,
    places: [
      { id: "nue-hauptmarkt", name: "Hauptmarkt and Schöner Brunnen", blurb: "Turn the golden ring; noon clock show at the Frauenkirche. Near the hotel.", tags: ["Old town", "Kid-friendly"] },
      { id: "nue-castle", name: "Imperial Castle (Kaiserburg)", blurb: "Sinwell Tower view and the Deep Well demonstration.", tags: ["History", "Kid-friendly"] },
      { id: "nue-cellars", name: "Historic Rock-Cut Cellars", blurb: "Guided tour of medieval beer cellars. Book English tours ahead.", tags: ["History"] },
      { id: "nue-duerer", name: "Albrecht Dürer's House", blurb: "The artist's home, with printmaking demonstrations.", tags: ["Art", "Museum"] },
      { id: "nue-toy", name: "Toy Museum", blurb: "Nuremberg's toymaking history. Great for an 11-year-old.", tags: ["Museum", "Kid-friendly"] },
      { id: "nue-gnm", name: "Germanisches Nationalmuseum", blurb: "Art and history, with the world's oldest globe.", tags: ["Museum", "Art"] },
      { id: "nue-railway", name: "DB Railway Museum", blurb: "Historic trains and model railways.", tags: ["Museum", "Kid-friendly"] },
      { id: "nue-handwerkerhof", name: "Handwerkerhof", blurb: "Craft workshops and Lebkuchen gingerbread shops.", tags: ["Shopping"] },
      { id: "nue-pegnitz", name: "Pegnitz river walk", blurb: "Hangman's Bridge and the Weinstadel, with a coffee stop.", tags: ["Relaxation"] },
      { id: "nue-lorenz", name: "St. Lawrence Church", blurb: "Gothic church with a carved Annunciation.", tags: ["History"] },
      { id: "nue-staatstheater", name: "Staatstheater Opera House", blurb: "Opera and ballet in a 1905 Art Nouveau building.", tags: ["Evening", "Music"] },
    ],
    restaurants: [
      { id: "nue-r-guldenstern", name: "Zum Gulden Stern", blurb: "Beechwood-grilled Nuremberg bratwursts.", tags: ["Franconian"] },
      { id: "nue-r-bratwursthaeusle", name: "Bratwursthäusle", blurb: "Bratwursts by St. Sebaldus church, sauerkraut and potato salad.", tags: ["Franconian"] },
      { id: "nue-r-heiliggeist", name: "Heilig-Geist-Spital", blurb: "Franconian dishes in a medieval hospital over the river.", tags: ["Franconian"] },
    ],
    bars: [
      { id: "nue-b-altstadthof", name: "Hausbrauerei Altstadthof", blurb: "Nuremberg Rotbier and Schäufele.", tags: ["Brewery"] },
      { id: "nue-b-barfuesser", name: "Barfüßer brewery", blurb: "Own beer in a huge vaulted cellar under a granary.", tags: ["Brewery"] },
      { id: "nue-b-schanzenbraeu", name: "Schanzenbräu Schankwirtschaft", blurb: "Popular local craft brewery in Gostenhof.", tags: ["Brewery"] },
    ],
  },
  {
    city: "Düsseldorf",
    days: 4,
    places: [
      { id: "dus-promenade", name: "Rhine promenade and Burgplatz", blurb: "River steps at sunset and the Schlossturm. Near the hotel.", tags: ["Relaxation", "Old town"] },
      { id: "dus-koe", name: "Königsallee (the Kö)", blurb: "Canal-side boulevard of luxury shops and the Kö-Galerie.", tags: ["Shopping"] },
      { id: "dus-rheinturm", name: "Rheinturm and MedienHafen", blurb: "TV tower view and the crooked Gehry buildings.", tags: ["View", "Kid-friendly"] },
      { id: "dus-k20", name: "K20 art museum", blurb: "Picasso, Klee, Matisse and Warhol.", tags: ["Art"] },
      { id: "dus-kunstpalast", name: "Kunstpalast", blurb: "Art museum by the Rhine.", tags: ["Art"] },
      { id: "dus-aquazoo", name: "Aquazoo Löbbecke Museum", blurb: "Aquarium and natural history.", tags: ["Kid-friendly", "Museum"] },
      { id: "dus-benrath", name: "Benrath Palace", blurb: "Pink baroque palace with long gardens and ponds.", tags: ["Relaxation", "History"] },
      { id: "dus-hofgarten", name: "Hofgarten park", blurb: "A green break between the shops.", tags: ["Relaxation"] },
      { id: "dus-kaiserswerth", name: "Kaiserswerth", blurb: "Riverside village with castle ruins, north of the center.", tags: ["Relaxation", "History"] },
      { id: "dus-cologne", name: "Cologne day trip: Cathedral", blurb: "25 to 30 minutes by train. 533 steps up the tower.", tags: ["Day trip", "History"] },
      { id: "dus-chocolate", name: "Cologne Chocolate Museum", blurb: "A sure hit with the kid.", tags: ["Day trip", "Kid-friendly"] },
      { id: "dus-oper", name: "Deutsche Oper am Rhein", blurb: "Opera and ballet at the edge of the Altstadt.", tags: ["Evening", "Music"] },
      { id: "dus-tonhalle", name: "Tonhalle", blurb: "Symphony concerts in a domed hall on the Rhine.", tags: ["Evening", "Music"] },
    ],
    restaurants: [
      { id: "dus-r-schumacher", name: "Brauerei Schumacher (Oststraße)", blurb: "Rheinischer Sauerbraten and Altbier since 1838.", tags: ["Rhineland"] },
      { id: "dus-r-fuechschen", name: "Im Füchschen", blurb: "Pork knuckle, sauerbraten and Altbier ice cream.", tags: ["Rhineland"] },
      { id: "dus-r-frueh", name: "Früh am Dom (Cologne)", blurb: "Himmel un Ääd and Kölsch next to the Cathedral.", tags: ["Day trip"] },
      { id: "dus-r-schiffchen", name: "Brauerei Zum Schiffchen", blurb: "Historic old-town brewhouse with hearty local plates.", tags: ["Rhineland"] },
    ],
    bars: [
      { id: "dus-b-uerige", name: "Uerige", blurb: "The most famous Altbier brewery. Waiters keep refilling.", tags: ["Brewery"] },
      { id: "dus-b-kuerzer", name: "Brauerei Kürzer", blurb: "Modern Altbier brewery on Kurze Straße.", tags: ["Brewery"] },
      { id: "dus-b-schluessel", name: "Zum Schlüssel", blurb: "Gatzweiler Altbier in the heart of the Altstadt.", tags: ["Brewery"] },
      { id: "dus-b-longestbar", name: "Bolkerstraße bars", blurb: "The \"longest bar in the world\" stretch of the old town.", tags: ["Bars"] },
    ],
  },
];
