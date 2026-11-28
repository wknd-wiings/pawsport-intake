/* PawsPort — intake data + assembler.
   The pet care passport questionnaire. Adapted from the plan's 56 questions
   for ALL species (Nov 27, 2026 locked ruling) plus the competitor gap-sweep
   additions (habitat & equipment, pickup permissions, pet insurance,
   equipment-failure plan, pre-trip supplies). Every question carries a
   spell-it-out helper line (the house standard).
   Types: text | email | textarea | choice-single | fields | med-list
   Conditions: showIf {species:[...]} / {stay:[...]} — evaluated live, so a
   bearded dragon's owner sees habitat questions and a dog's owner never does.
*/
"use strict";

const SECTIONS = [
  "Your pet", "Where your pet will stay", "You & your contacts",
  "Vet & emergency vet", "Habitat & equipment", "Food & water",
  "Medications", "The daily routine", "Behavior & quirks", "Health",
  "Emergency authorization", "House notes", "If something happens to you",
  "Anything else",
];

const MED_FIELDS = [
  { key: "name", label: "Medicine name (from the bottle or box)" },
  { key: "dose", label: "One dose is… (e.g. “one tablet”, “2 drops”, “a pinch of calcium powder”)" },
  { key: "when", label: "When is it given? (times of day, days of the week)" },
  { key: "how", label: "How do you give it? (in food, by mouth, on the skin…)" },
  { key: "where_kept", label: "Where is it kept? (exact spot)" },
  { key: "if_missed", label: "If a dose is missed, what should the sitter do?" },
  { key: "cannot_miss", label: "Can this dose NEVER be missed? (yes / no)" },
];

const QUESTIONS = [
  // ------------------------------------------------- S0 order proof (the lock)
  { id: "order_proof", section: 0, type: "text", required: true,
    q: "Your order number — or the email you paid with",
    help: "From your Etsy order confirmation, or the email receipt if you paid on our website. Your PawsPort can't be built without it — this is how we know it's really your order. Either one works: type your Etsy order number, or the email address you paid with." },
  // ---------------------------------------------------------- S0 your pet
  { id: "species_group", section: 0, type: "choice-single",
    options: [
      { v: "dog", t: "Dog" }, { v: "cat", t: "Cat" },
      { v: "reptile", t: "Reptile — lizard, snake, turtle, tortoise" },
      { v: "bird", t: "Bird" },
      { v: "small_mammal", t: "Small mammal — rabbit, guinea pig, ferret, hamster…" },
      { v: "fish", t: "Fish / aquatic" },
      { v: "other", t: "Other" },
    ],
    q: "What kind of pet is this?",
    help: "Pick the closest one. PawsPort covers every kind of pet — the questions change to fit yours, so a bearded dragon gets habitat questions and a dog gets walk questions." },
  { id: "pet_name", section: 0, type: "text",
    q: "What is your pet's name?",
    help: "The name on their paperwork — the vet and the boarding desk use this one." },
  { id: "answers_to", section: 0, type: "text",
    q: "What name do they actually answer to?",
    help: "A nickname or short name, if it's different. The passport uses this name everywhere, because the sitter should too." },
  { id: "species_detail", section: 0, type: "text",
    q: "What breed or species, exactly?",
    help: "“Bully breed mix,” “Domestic shorthair,” “Bearded dragon,” “Ball python” — your best description is fine. For reptiles and exotics, the exact species matters: care is species-specific." },
  { id: "age", section: 0, type: "text",
    q: "How old is your pet?",
    help: "Age, or birth/hatch date if you know it. “About 6” is a fine answer." },
  { id: "weight", section: 0, type: "text",
    q: "How much does your pet weigh?",
    help: "Your best guess is fine — vets use weight for medicine doses, and boarding desks ask for it." },
  { id: "color_markings", section: 0, type: "textarea",
    q: "What does your pet look like — colors and markings?",
    help: "The things you'd tell someone searching for them: stripes, spots, a white patch, one folded ear. Write it like a description for a stranger." },
  { id: "sex_spay", section: 0, type: "text",
    q: "Is your pet male or female — and spayed or neutered?",
    help: "Boarding places ask this. For reptiles and birds, write the sex if you know it, or “not sure.”" },
  { id: "microchip", section: 0, type: "text", showIf: { speciesNot: ["fish"] },
    q: "Is your pet microchipped? Chip number and registry company, if you know them.",
    help: "It's on your vet paperwork. If you don't know, write “don't know” — don't skip the question. An unregistered chip can't bring a pet home, so if it's not registered, that's a before-you-travel job." },
  { id: "collar_tags", section: 0, type: "text", showIf: { species: ["dog", "cat", "small_mammal", "other"] },
    q: "Does your pet wear a collar or harness with tags? What's on them?",
    help: "Collar color helps a stranger identify your pet fast. Write what's on the tags — name, your phone, anything else." },

  // ------------------------------------------- S1 where your pet will stay
  { id: "stay_type", section: 1, type: "choice-single",
    options: [
      { v: "home_sitter", t: "A sitter comes to my home" },
      { v: "boarding", t: "My pet goes to a boarding place" },
      { v: "vet", t: "My pet boards at the vet" },
      { v: "family_home", t: "My pet stays at a family member's / friend's home" },
    ],
    q: "Where will your pet stay while you're away?",
    help: "This decides which pages your passport leans on. Every passport works for every kind of stay — this just puts the right page up front." },
  { id: "care_who", section: 1, type: "text",
    q: "Who will be caring for your pet — name and phone, or the boarding place's name?",
    help: "“My sister Dana, 555-0134” or “Happy Paws Boarding.” If you haven't booked yet, write that — you can still build the passport now." },
  { id: "care_dates", section: 1, type: "text",
    q: "What are the care dates?",
    help: "From when to when — “Friday Dec 10 to Sunday Dec 14.” It prints on the cover so nobody guesses." },
  { id: "trip_contact_plan", section: 1, type: "textarea",
    q: "How should the sitter reach you while you're away — and how often do you want updates?",
    help: "“Text me once a day with a photo. If I don't answer in 2 hours, call. On the cruise Dec 12 I'll have no signal — use my sister.” Whatever is true for your trip." },

  // ------------------------------------------------- S2 you & your contacts
  { id: "owner_name", section: 2, type: "text",
    q: "What is your full name?",
    help: "Your name goes on the cover and on the authorization page, exactly as you'd sign it." },
  { id: "owner_phone", section: 2, type: "text",
    q: "What is the best phone number to reach you while you're away?",
    help: "The one you'll actually answer on the trip, with the area code." },
  { id: "delivery_email", section: 2, type: "email",
    q: "What email should we send the finished PawsPort to?",
    help: "Your passport arrives here as a PDF within 24–48 hours of you finishing these questions." },
  { id: "backup_email", section: 2, type: "email",
    q: "Is there a backup email you'd also like it sent to? (optional)",
    help: "A spouse, a family member, the sitter — anyone you trust. Leave it blank if not." },
  { id: "second_contact", section: 2, type: "fields",
    fields: [
      { key: "name", label: "Their full name" },
      { key: "phone", label: "Their phone number" },
      { key: "relationship", label: "How they're connected to you (neighbor, sister, friend…)" },
    ],
    q: "Who is your second emergency contact?",
    help: "Someone local, who could get to your pet fast if you can't be reached. Name, phone, and how you know them." },
  { id: "pickup_people", section: 2, type: "textarea", showIf: { stay: ["boarding", "vet"] },
    q: "Who is allowed to pick your pet up from boarding?",
    help: "Names, exactly. Boarding desks will only release your pet to people on this list — if someone isn't named here, they can't collect your pet, even family." },

  // ---------------------------------------------------- S3 vet & emergency
  { id: "vet", section: 3, type: "fields",
    fields: [
      { key: "clinic", label: "Clinic name" },
      { key: "phone", label: "Phone number" },
      { key: "address", label: "Address" },
    ],
    q: "Who is your regular veterinarian?",
    help: "Clinic name, phone, and address. For reptiles, birds, and exotics: write your EXOTICS vet if you have one — most regular vets don't treat them, and the middle of a trip is the wrong time to find that out." },
  { id: "emergency_vet", section: 3, type: "fields",
    fields: [
      { key: "clinic", label: "Emergency clinic name" },
      { key: "phone", label: "Phone number" },
      { key: "address", label: "Address" },
    ],
    q: "If it's the middle of the night, which emergency vet should be used?",
    help: "Name, phone, address. If you don't have one, write “don't know” and we'll print the space for you to fill in by hand before you leave." },
  { id: "vet_account", section: 3, type: "text",
    q: "Is there anything your vet's office already has on file — an account name, a card on file, a note?",
    help: "“Account under my name, card on file” can be the difference between treatment starting now or later. Write whatever is true." },
  { id: "insurance", section: 3, type: "text",
    q: "Does your pet have pet insurance? Provider and policy number, if so.",
    help: "Leave blank if none. If yes, this prints with the vet information so the sitter isn't hunting for it during an emergency." },

  // ------------------------------------------------- S4 habitat & equipment
  { id: "habitat_home", section: 4, type: "textarea",
    showIf: { species: ["reptile", "bird", "small_mammal", "fish"] },
    q: "Describe your pet's home — the enclosure, tank, or cage, and where it is in the house.",
    help: "Size, what's inside it (hides, branches, perches, wheel, plants), and the exact room and spot. The sitter's whole job happens here." },
  { id: "temp_hot", section: 4, type: "text",
    showIf: { species: ["reptile", "fish"] },
    q: "What temperature must the warm side / the water be?",
    help: "A number, like “basking spot 100–110°F.” For reptiles this is life-or-death information — a day at the wrong temperature can make them sick. Copy it from your own setup notes." },
  { id: "temp_cool", section: 4, type: "text", showIf: { species: ["reptile"] },
    q: "And the cool side?",
    help: "The temperature the cool end of the enclosure should sit at, like “80–85°F.” Your pet moves between the two to regulate their body — both numbers matter." },
  { id: "humidity", section: 4, type: "text",
    showIf: { species: ["reptile", "bird"] },
    q: "What humidity does your pet need — and how is it kept there?",
    help: "“50–60%, mist the enclosure every morning.” Write the target and the job that holds it there." },
  { id: "lighting", section: 4, type: "textarea",
    showIf: { species: ["reptile", "bird", "fish"] },
    q: "Walk the sitter through the lights: which lights, on what hours, on a timer?",
    help: "For reptiles: UVB hours are not optional — “UVB and basking light on the timer, 7 AM to 7 PM.” Say where the timer is and what to check if a light is out." },
  { id: "habitat_water", section: 4, type: "textarea",
    showIf: { species: ["reptile", "fish", "small_mammal"] },
    q: "What about water inside the enclosure — drinking, soaking, misting, water changes?",
    help: "“Shallow dish, changed daily. Mist the plants on Tuesday.” For fish: what water care happens during the stay, in plain steps — or “none, it's handled” if true." },
  { id: "substrate", section: 4, type: "text",
    showIf: { species: ["reptile", "small_mammal", "bird"] },
    q: "What bedding / substrate / cage liner do you use, and what changing does the sitter do?",
    help: "Spot-clean daily? Full change weekly? Where the fresh supply is kept. One plain sentence is enough." },
  { id: "equipment_check", section: 4, type: "textarea",
    showIf: { species: ["reptile", "bird", "small_mammal", "fish"] },
    q: "What equipment must the sitter check every day — and how do they check it?",
    help: "“Read the thermometer on the warm side every morning — it should say about 100. Check the heat mat light is on.” Write the check the way you'd say it standing there." },
  { id: "equipment_failure", section: 4, type: "textarea",
    showIf: { species: ["reptile", "bird", "small_mammal", "fish"] },
    q: "If the heat, a light, or the filter fails while you're away, what should the sitter do?",
    help: "Spare bulbs and parts — where are they? Who can they call? For a reptile, a dead heat lamp is an emergency, not a shrug — this answer prints on the Red Flags page." },

  // --------------------------------------------------------- S5 food & water
  { id: "food_eats", section: 5, type: "textarea",
    q: "What does your pet eat — the exact food?",
    help: "Brand and product (“the salmon one in the blue bag”), or for reptiles the exact mix (“collard greens and butternut squash daily; dubia roaches three times a week”). The sitter may have to buy more — write it so they can." },
  { id: "food_amount", section: 5, type: "text",
    q: "How much at each meal?",
    help: "Cups, cans, scoops, handfuls — and say what the scoop is. “Two level scoops with the red scoop in the bag.”" },
  { id: "food_times", section: 5, type: "text",
    q: "What times does your pet eat?",
    help: "“7 AM and 5 PM.” Pets run on this clock even when you're gone." },
  { id: "feeder_live", section: 5, type: "textarea",
    showIf: { species: ["reptile", "bird", "small_mammal"] },
    q: "Does your pet eat live food? What, how often, and where is it kept?",
    help: "Crickets, roaches, worms — how many, how often, where the container lives, and what the sitter does with leftovers. Uneaten live insects should never be left loose in the enclosure — say so here if that's your rule." },
  { id: "supplements", section: 5, type: "textarea",
    showIf: { species: ["reptile", "bird"] },
    q: "Any powders or supplements — calcium, vitamins? How and how often?",
    help: "“Dust the roaches with the calcium powder in the white tub, every feeding; multivitamin on Sundays.” Missing calcium is a slow emergency for reptiles — spell it out." },
  { id: "treats", section: 5, type: "textarea",
    q: "What treats can your pet have — and how many in a day?",
    help: "And where the treats are kept. Sitters are soft-hearted; give them a number." },
  { id: "never_eat", section: 5, type: "textarea",
    q: "What must your pet NEVER eat?",
    help: "Foods that are dangerous for them — chocolate, grapes, xylitol for dogs; avocado for birds; anything your pet is allergic to or that makes them sick. This answer prints on the Red Flags page, in big type." },
  { id: "water", section: 5, type: "textarea",
    q: "Anything special about drinking water?",
    help: "Bowl location, how often it's refreshed, ice cubes, filtered only — whatever is true at your house. Skip the enclosure water — you covered that above if it applied." },

  // --------------------------------------------------------- S6 medications
  { id: "medications", section: 6, type: "med-list",
    q: "What medications does your pet take? Add one entry per medicine.",
    help: "Include flea, tick, and heartworm preventives — sitters forget those most. If your pet takes none, tap “No medications” and move on. This is your own record, copied from your labels — PawsPort never suggests a medicine or a dose." },
  { id: "med_notes", section: 6, type: "textarea",
    q: "Anything else about medicines the sitter should know?",
    help: "Where the pill organizer lives, the trick that makes doses easy, what a refused dose looks like. Optional — skip if there's nothing." },

  // ------------------------------------------------------ S7 daily routine
  { id: "day_routine", section: 7, type: "textarea",
    q: "Walk me through your pet's normal day, morning to night.",
    help: "Wake-up, bathroom or enclosure check, meals, walks or play, quiet time, bedtime — in order, with rough times. This story is the sitter's whole job, written down." },
  { id: "exercise", section: 7, type: "textarea",
    q: "What exercise or play does your pet expect every day?",
    help: "Dogs: walks — how many, how long, the usual route. Cats: play sessions. Reptiles and birds: out-of-enclosure time, if any, and the rules for it. Small mammals: wheel and floor time." },
  { id: "toilet", section: 7, type: "textarea",
    showIf: { species: ["dog", "cat", "small_mammal"] },
    q: "What is the bathroom routine?",
    help: "Dogs: yard or walks, where the bags and wipes are. Cats: litter box — where it is, how often it's cleaned, what litter. Small mammals: spot-cleaning the cage corners." },
  { id: "sleep", section: 7, type: "text",
    q: "Where does your pet sleep?",
    help: "Their bed, crate, perch, hide — and any bedtime ritual that settles them." },
  { id: "alone", section: 7, type: "textarea",
    q: "When your pet is alone, where do they stay — and what's the longest they're used to being left?",
    help: "Free roam, one room, a crate, their enclosure. And the honest longest stretch, so the sitter can plan their own day." },

  // ---------------------------------------------------- S8 behavior & quirks
  { id: "fears", section: 8, type: "textarea",
    q: "What is your pet afraid of?",
    help: "Thunder, fireworks, the vacuum, strangers at the door, being sprayed with water. Name it all — a warned sitter is a calm sitter." },
  { id: "triggers", section: 8, type: "textarea",
    q: "What upsets or sets your pet off?",
    help: "Other dogs on walks, the doorbell, being picked up, hands near the enclosure, having their tail touched. The things that turn a good day sideways." },
  { id: "comforts", section: 8, type: "textarea",
    q: "What comforts your pet when they're scared or upset?",
    help: "A blanket, a specific toy, a quiet room, being left alone — what actually works, from your experience." },
  { id: "escape", section: 8, type: "textarea",
    q: "Is your pet an escape artist?",
    help: "Door-dasher, fence-jumper, digger, leash-puller, lid-lifter, slips the collar. Be honest — this prints on the Red Flags page." },
  { id: "other_animals", section: 8, type: "text",
    q: "How is your pet with other animals?",
    help: "Friendly, nervous, must be kept apart — and for reptiles and small mammals, any animal that must never be housed or out at the same time." },
  { id: "people", section: 8, type: "text",
    q: "How is your pet with people they don't know — and with children?",
    help: "Welcomes everyone, hides, needs a slow introduction. One honest line." },
  { id: "bite_history", section: 8, type: "textarea",
    q: "Has your pet ever bitten, scratched, or struck at anyone — or tried to?",
    help: "No judgment — the sitter needs the truth to keep everybody safe, including your pet. This prints on the Red Flags page." },
  { id: "handling", section: 8, type: "textarea",
    q: "How should your pet be handled — and how should they NOT be handled?",
    help: "Dogs: the cues and commands they know. Reptiles: support the whole body, never grab the tail. Birds: step-up rules. Write the safe way, plainly." },

  // -------------------------------------------------------------- S9 health
  { id: "conditions", section: 9, type: "textarea",
    q: "Does your pet have any ongoing health conditions?",
    help: "Arthritis, diabetes, seizures, shedding trouble, a heart murmur — anything the sitter is living alongside. Write “none” if none." },
  { id: "allergies", section: 9, type: "textarea",
    q: "Does your pet have any allergies — food, medicine, or environmental?",
    help: "And what a reaction looks like, if you know. Allergies print on the Red Flags page and the Vet & Boarding page." },
  { id: "vaccines", section: 9, type: "text",
    showIf: { species: ["dog", "cat", "small_mammal"] },
    q: "Are vaccinations up to date? When was the last rabies shot?",
    help: "Boarding places require this. Dates are best; “up to date, paperwork in the kitchen drawer” works too." },
  { id: "last_visit", section: 9, type: "text",
    q: "When was your pet's last vet visit, and what was it for?",
    help: "“October, annual checkup, all clear.” One line." },
  { id: "watch_for", section: 9, type: "textarea",
    q: "Anything new or different lately the sitter should watch?",
    help: "Eating less, limping, sleeping more, not basking, a lump you found. The small things you'd notice yourself — now the sitter knows to notice them too." },

  // ------------------------------------------------- S10 emergency authorization
  { id: "authorizer", section: 10, type: "fields",
    fields: [
      { key: "name", label: "Their full name" },
      { key: "phone", label: "Their phone number" },
    ],
    q: "If your pet needs emergency care and you cannot be reached, who may authorize treatment?",
    help: "This person would be making a medical decision for your pet. Pick someone who will answer the phone. It can be the sitter themselves — if so, write their name here." },
  { id: "spending_limit", section: 10, type: "text",
    q: "How much may be spent on emergency care WITHOUT reaching you first?",
    help: "A dollar amount you set — like “$500.” Emergency vets often need a number before they start treatment. $0 means “reach me no matter what.” This prints on the Vet & Boarding page, over your signature." },
  { id: "wishes", section: 10, type: "textarea",
    q: "If you truly cannot be reached and your pet is suffering, what do you want done?",
    help: "The hard question, and the important one. Write what you'd want the vet and the sitter to know about your wishes — treatments you'd want tried, and the point at which you'd want them to let go. Your words, your call." },
  { id: "signature", section: 10, type: "fields",
    fields: [
      { key: "name", label: "Type your full name (your signature)" },
      { key: "date", label: "Today's date" },
    ],
    q: "Sign the authorization: type your full name and today's date.",
    help: "It prints as a signature line in the passport, with your typed name and the date, so the vet or boarding desk can see the authorization came from you. PawsPort records YOUR instructions — it is not a legal document and doesn't replace the facility's own forms." },

  // ---------------------------------------------------------- S11 house notes
  { id: "house_entry", section: 11, type: "textarea", showIf: { stay: ["home_sitter"] },
    q: "How does the sitter get in — key, code, garage — and what is the alarm situation?",
    help: "If there's an alarm code the sitter needs, this is the place. It prints only in the passport you hand them — and remember our promise: we delete your answers from our side after delivery." },
  { id: "house_trash", section: 11, type: "text", showIf: { stay: ["home_sitter"] },
    q: "What day is trash day, and where do the bins go?",
    help: "One line. Sitters always ask." },
  { id: "house_plants", section: 11, type: "text", showIf: { stay: ["home_sitter"] },
    q: "Any plants to water, or anything else in the house that needs a hand?",
    help: "Optional. “The fern on the porch, twice a week.”" },
  { id: "house_mail", section: 11, type: "text", showIf: { stay: ["home_sitter"] },
    q: "Should the sitter bring in mail and packages?",
    help: "Yes or no, and where to put them." },

  // --------------------------------------------- S12 if something happens to me
  { id: "longterm_taker", section: 12, type: "fields",
    fields: [
      { key: "name", label: "Their full name" },
      { key: "phone", label: "Their phone number" },
    ],
    q: "If something happened to you and you could not come home, who should take your pet?",
    help: "The person who would raise your pet, not just feed them for a week. Name and phone." },
  { id: "longterm_agreed", section: 12, type: "choice-single",
    options: [
      { v: "yes", t: "Yes — they agreed" },
      { v: "not_asked", t: "Not asked yet" },
      { v: "deciding", t: "Asked — still deciding" },
    ],
    q: "Has that person agreed to it?",
    help: "If you haven't asked yet, that's okay — answering this question is a good reason to ask." },
  { id: "longterm_notes", section: 12, type: "textarea",
    q: "Anything else about your pet's long-term future that person should know?",
    help: "Where the vet records are, money set aside for the pet, the one thing you'd most want them to keep doing." },

  // ------------------------------------------------------- S13 anything else
  { id: "anything_else", section: 13, type: "textarea",
    q: "Anything else the sitter or boarder should know that we didn't ask?",
    help: "The thing only you know. The funny habit, the one weird rule, the detail that would make you say “oh — and one more thing” at the door. This is the place." },
];

/* ------------------------------------------------------------ visibility */
function isVisible(qq, answers) {
  const c = qq.showIf;
  if (!c) return true;
  if (c.species && !c.species.includes(answers.species_group)) return false;
  if (c.speciesNot && c.speciesNot.includes(answers.species_group)) return false;
  if (c.stay && !c.stay.includes(answers.stay_type)) return false;
  return true;
}
function visibleQuestions(answers) {
  return QUESTIONS.filter((qq) => isVisible(qq, answers));
}

/* ------------------------------------------------------------ assembly */
function assemble(answers) {
  const f = (o) => o || {};
  return {
    pet: {
      name: answers.pet_name || "", answers_to: answers.answers_to || "",
      species_group: answers.species_group || "", species_detail: answers.species_detail || "",
      age: answers.age || "", weight: answers.weight || "",
      color_markings: answers.color_markings || "", sex_spay: answers.sex_spay || "",
      microchip: answers.microchip || "", collar_tags: answers.collar_tags || "",
    },
    stay: {
      type: answers.stay_type || "", who: answers.care_who || "",
      dates: answers.care_dates || "", contact_plan: answers.trip_contact_plan || "",
    },
    owner: {
      name: answers.owner_name || "", phone: answers.owner_phone || "",
      email: answers.delivery_email || "", backup_email: answers.backup_email || "",
      second_contact: f(answers.second_contact), pickup_people: answers.pickup_people || "",
    },
    vet: {
      clinic: f(answers.vet), emergency: f(answers.emergency_vet),
      account: answers.vet_account || "", insurance: answers.insurance || "",
    },
    habitat: {
      home: answers.habitat_home || "", temp_hot: answers.temp_hot || "",
      temp_cool: answers.temp_cool || "", humidity: answers.humidity || "",
      lighting: answers.lighting || "", water: answers.habitat_water || "",
      substrate: answers.substrate || "", equipment_check: answers.equipment_check || "",
      equipment_failure: answers.equipment_failure || "",
    },
    food: {
      eats: answers.food_eats || "", amount: answers.food_amount || "",
      times: answers.food_times || "", feeder_live: answers.feeder_live || "",
      supplements: answers.supplements || "", treats: answers.treats || "",
      never_eat: answers.never_eat || "", water: answers.water || "",
    },
    medications: (answers.medications || []).filter((m) => m && m.name),
    med_notes: answers.med_notes || "",
    routine: {
      day: answers.day_routine || "", exercise: answers.exercise || "",
      toilet: answers.toilet || "", sleep: answers.sleep || "", alone: answers.alone || "",
    },
    behavior: {
      fears: answers.fears || "", triggers: answers.triggers || "",
      comforts: answers.comforts || "", escape: answers.escape || "",
      other_animals: answers.other_animals || "", people: answers.people || "",
      bite_history: answers.bite_history || "", handling: answers.handling || "",
    },
    health: {
      conditions: answers.conditions || "", allergies: answers.allergies || "",
      vaccines: answers.vaccines || "", last_visit: answers.last_visit || "",
      watch_for: answers.watch_for || "",
    },
    emergency: {
      authorizer: f(answers.authorizer), spending_limit: answers.spending_limit || "",
      wishes: answers.wishes || "", signature: f(answers.signature),
    },
    house: {
      entry: answers.house_entry || "", trash: answers.house_trash || "",
      plants: answers.house_plants || "", mail: answers.house_mail || "",
    },
    long_term: {
      taker: f(answers.longterm_taker), agreed: answers.longterm_agreed || "",
      notes: answers.longterm_notes || "",
    },
    anything_else: answers.anything_else || "",
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { QUESTIONS, SECTIONS, MED_FIELDS, isVisible, visibleQuestions, assemble };
}
