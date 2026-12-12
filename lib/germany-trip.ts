/**
 * Sample 10-day Germany family trip, shown at /germany.
 * Copied from the trip plan doc; edit here to change the page.
 */

export type DayPlan = {
  day: number;
  title: string;
  items: { label: string; text: string }[];
};

export type CityPlan = {
  city: string;
  days: string;
  note?: string;
  plan: DayPlan[];
};

export const tripIntro = {
  who: "2 parents (55) and 1 kid (11)",
  hotels:
    "Central hotels near Marienplatz (Munich), Hauptmarkt (Nuremberg) and the Altstadt (Düsseldorf).",
  shape:
    "Each day has one easy activity close to the hotel, one bigger outing, and one restaurant or brewery for local food and beer. Kids usually order Spezi (cola and orange soda) or Apfelschorle (apple juice with sparkling water).",
};

export const atAGlance: { day: number; city: string; focus: string; highlight: string }[] = [
  { day: 1, city: "Munich", focus: "Shopping + old town", highlight: "Marienplatz, Kaufingerstraße, Viktualienmarkt" },
  { day: 2, city: "Munich", focus: "Museum + relaxation", highlight: "Deutsches Museum, English Garden" },
  { day: 3, city: "Munich", focus: "Art + relaxation", highlight: "Pinakothek galleries, Nymphenburg gardens" },
  { day: 4, city: "Nuremberg", focus: "Sightseeing + shopping", highlight: "Imperial Castle, Handwerkerhof crafts and gingerbread" },
  { day: 5, city: "Nuremberg", focus: "Museums", highlight: "Rock-cut cellars, Dürer's House, Toy Museum" },
  { day: 6, city: "Nuremberg", focus: "Art and history + relaxation", highlight: "Germanisches Nationalmuseum, Pegnitz river walk" },
  { day: 7, city: "Düsseldorf", focus: "Relaxation", highlight: "Rhine promenade, Altstadt" },
  { day: 8, city: "Düsseldorf", focus: "Shopping", highlight: "Königsallee, Rheinturm" },
  { day: 9, city: "Cologne (day trip)", focus: "Museum", highlight: "Cathedral, Chocolate Museum" },
  { day: 10, city: "Düsseldorf", focus: "Art + relaxation", highlight: "K20 art museum, Benrath Palace park" },
];

export const cities: CityPlan[] = [
  {
    city: "Munich",
    days: "Days 1–3",
    plan: [
      {
        day: 1,
        title: "Old town and shopping",
        items: [
          { label: "Near the hotel", text: "Marienplatz and the Glockenspiel show (11 am, plus 12 pm March to October). Climb St. Peter's tower (about 300 steps, Alps view on a clear day) and graze through Viktualienmarkt, the food market." },
          { label: "Shopping", text: "Kaufingerstraße and Neuhauser Straße for department stores and sports shops. Maximilianstraße for luxury brands, and Dallmayr delicatessen for food gifts." },
          { label: "Eat and drink: Hofbräuhaus am Platzl", text: "The famous beer hall, with a brass band and huge shared tables. Order Schweinshaxe (roast pork knuckle), Obatzda (cheese dip) with a giant pretzel, and a Hofbräu Helles." },
        ],
      },
      {
        day: 2,
        title: "Science museum and a lazy afternoon in the park",
        items: [
          { label: "Museum", text: "Deutsches Museum, one of the world's biggest science and technology museums. Planes, ships, mines and hands-on rooms keep an 11-year-old busy, so plan the morning there." },
          { label: "Relaxation", text: "Rent bikes, or join a guided bike tour with a beer garden stop, and ride through the Hofgarten into the English Garden. Watch the Eisbach surfers, rent a rowboat in summer, and sit down at the Chinese Tower beer garden." },
          { label: "Eat and drink: Weisses Bräuhaus im Tal (Schneider Weisse)", text: "The home of Schneider wheat beer. Try Weißwurst (white sausage with sweet mustard, traditionally before noon), Schweinebraten (roast pork with dumplings) and Kaiserschmarrn for dessert." },
        ],
      },
      {
        day: 3,
        title: "Art morning and palace gardens",
        items: [
          { label: "Art", text: "The Kunstareal art quarter. Pick the Alte Pinakothek for Old Masters (Dürer, Rubens, Rembrandt), or the Pinakothek der Moderne, whose design collection of cars, chairs and gadgets also works for a kid. Sunday entry is much cheaper." },
          { label: "Relaxation", text: "Nymphenburg Palace and its huge park with canals and swans. Or swim at the Müller'sches Volksbad, a 1901 Art Nouveau pool. If the kid would rather see cars, swap in BMW Welt and the Olympic Tower." },
          { label: "Eat and drink: Augustiner-Keller", text: "A classic beer cellar (a huge beer garden in summer) pouring Augustiner, Munich's oldest brewery, from wooden barrels. Order half a roast chicken (Hendl), Leberkäse or Ochsenfetzen." },
        ],
      },
    ],
  },
  {
    city: "Nuremberg",
    days: "Days 4–6",
    note: "The train from Munich takes about 1 hour 10 minutes on the ICE.",
    plan: [
      {
        day: 4,
        title: "Imperial Castle and craft shopping",
        items: [
          { label: "Near the hotel", text: "Hauptmarkt. Turn the golden ring on the Schöner Brunnen for luck, and be at the Frauenkirche at noon for the mechanical clock show. Then walk up to the Imperial Castle for the Sinwell Tower view and the Deep Well demonstration." },
          { label: "Shopping", text: "The Handwerkerhof, a walled courtyard of craft workshops (glass, pewter, toys). Buy Lebkuchen, Nuremberg's famous gingerbread, in tins from Lebkuchen-Schmidt or Wicklein." },
          { label: "Eat and drink: Zum Gulden Stern", text: "It calls itself the oldest bratwurst kitchen in the world. Order small bratwursts grilled over beechwood, \"Drei im Weggla\" (three in a roll) or with sauerkraut and potato salad." },
        ],
      },
      {
        day: 5,
        title: "Museum day: cellars, Dürer and toys",
        items: [
          { label: "Near the hotel", text: "Guided tour of the Historic Rock-Cut Cellars under the castle (English on set days, so book ahead). Then Albrecht Dürer's House (ask about the printmaking demonstration) and St. Lawrence Church on the walk back." },
          { label: "Bigger outing", text: "The Toy Museum (Spielzeugmuseum), a strong pick for an 11-year-old, given Nuremberg's toymaking history." },
          { label: "Eat and drink: Hausbrauerei Altstadthof", text: "A small brewery whose Nuremberg Rotbier (red beer) matures in those cellars. Pair it with Schäufele, roast pork shoulder with crackling and potato dumplings." },
        ],
      },
      {
        day: 6,
        title: "Art and history, then a slow evening",
        items: [
          { label: "Art and history", text: "The Germanisches Nationalmuseum: Dürer's paintings, the oldest surviving globe, armor and musical instruments. Two to three hours on the highlights is plenty. For the parents only, the Documentation Center Nazi Party Rally Grounds is a powerful but heavy option." },
          { label: "Relaxation", text: "A slow walk along the Pegnitz river to the Hangman's Bridge and the Weinstadel, with a coffee-and-cake stop." },
          { label: "Eat and drink: Barfüßer brewery", text: "In the Mauthalle, a huge vaulted cellar under a 15th-century granary. It brews its own beer and serves big Franconian plates." },
        ],
      },
    ],
  },
  {
    city: "Düsseldorf",
    days: "Days 7–10",
    note: "The train from Nuremberg takes about 4 hours on the ICE.",
    plan: [
      {
        day: 7,
        title: "Relaxed arrival on the Rhine",
        items: [
          { label: "Relaxation, near the hotel", text: "Stroll the Rhine promenade, sit on the river steps at sunset, and walk to Burgplatz and the Schlossturm. Look for the cartwheeler (Radschläger) statues, Düsseldorf's mascot." },
          { label: "Eat and drink: Uerige", text: "The most famous Altbier brewery in the old town, where waiters refill your glass until you cover it with your coaster. Try Halve Hahn (a rye roll with aged Gouda), Düsseldorf mustard and pork knuckle." },
        ],
      },
      {
        day: 8,
        title: "Shopping on the Kö",
        items: [
          { label: "Shopping, near the hotel", text: "Königsallee, the canal-side boulevard of luxury brands, and the Kö-Galerie mall. For everyday stores, cross to Schadowstraße and the Kö-Bogen." },
          { label: "Relaxation", text: "A break in the Hofgarten park. In the late afternoon, walk to the MedienHafen for the crooked Gehry buildings and go up the Rheinturm for the city view." },
          { label: "Eat and drink: Brauerei Schumacher (Oststraße)", text: "Brewing Altbier since 1838. Order Rheinischer Sauerbraten (marinated pot roast)." },
        ],
      },
      {
        day: 9,
        title: "Museum day trip to Cologne",
        items: [
          { label: "Bigger outing", text: "Cologne is 25 to 30 minutes away by train. See the Cathedral (533 steps up the tower), then the Chocolate Museum, a sure hit with the kid." },
          { label: "Eat and drink: Früh am Dom", text: "Next to the Cathedral. Kölsch comes in small glasses that keep coming. Try Himmel un Ääd (black pudding with mashed potato and apple)." },
        ],
      },
      {
        day: 10,
        title: "Art and a palace garden",
        items: [
          { label: "Art, near the hotel", text: "K20 on Grabbeplatz, with Picasso, Klee, Matisse and Warhol. The Kunstpalast is the alternative, and the Aquazoo Löbbecke Museum is nearby if the kid needs a break from art." },
          { label: "Relaxation", text: "Benrath Palace, a pink baroque palace with long gardens and ponds. An easy, quiet last afternoon." },
          { label: "Eat and drink: Im Füchschen (Ratinger Straße)", text: "Brewing since 1640. Famous for pork knuckle, sauerbraten and Altbier ice cream. A good farewell dinner." },
        ],
      },
    ],
  },
];

export const concerts: { city: string; venue: string; what: string; when: string }[] = [
  { city: "Munich", venue: "Bavarian State Opera, Nationaltheater", what: "World-class opera and ballet, 5 minutes from Marienplatz", when: "Day 1 or 3 evening" },
  { city: "Munich", venue: "Gärtnerplatztheater", what: "Operetta and musicals, lighter and shorter, easy for a kid", when: "Day 2 evening" },
  { city: "Munich", venue: "Munich Philharmonic, Isarphilharmonie", what: "Symphony concerts in a modern hall", when: "Any evening" },
  { city: "Nuremberg", venue: "Staatstheater Nürnberg Opera House", what: "Opera, ballet and concerts in a 1905 Art Nouveau building", when: "Day 5 evening" },
  { city: "Nuremberg", venue: "Klassik Open Air, Luitpoldhain", what: "Free orchestra concerts on the lawn with a picnic", when: "If you visit in summer" },
  { city: "Düsseldorf", venue: "Deutsche Oper am Rhein", what: "Opera and ballet at the edge of the Altstadt", when: "Day 7 or 8 evening" },
  { city: "Düsseldorf", venue: "Tonhalle", what: "Düsseldorfer Symphoniker in a domed hall on the Rhine", when: "Day 10 evening" },
  { city: "Cologne", venue: "Kölner Philharmonie", what: "Concerts beside the Cathedral", when: "Day 9 evening" },
];

export const travelChannelPicks: { experience: string; city: string; day: string }[] = [
  { experience: "Glockenspiel at Marienplatz, then Weisswurst and pretzels at Viktualienmarkt", city: "Munich", day: "Day 1" },
  { experience: "Bike ride through the English Garden to the Eisbach surfers and a beer garden", city: "Munich", day: "Day 2" },
  { experience: "Residenz, Dallmayr delicatessen, Alte Pinakothek", city: "Munich", day: "Days 1 and 3" },
  { experience: "Imperial Castle and its Deep Well", city: "Nuremberg", day: "Day 4" },
  { experience: "Medieval rock-cut beer cellars under the old town", city: "Nuremberg", day: "Day 5" },
  { experience: "Dürer's House and St. Lawrence Church", city: "Nuremberg", day: "Day 5" },
  { experience: "Germanisches Nationalmuseum and the world's oldest globe (1492)", city: "Nuremberg", day: "Day 6" },
  { experience: "Christkindlesmarkt on the Hauptmarkt", city: "Nuremberg", day: "If you travel in December" },
];
