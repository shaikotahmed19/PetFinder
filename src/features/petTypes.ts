// A practical ordering for the selector, not measured visitor popularity.
const common = [
  "Dog",
  "Cat",
  "Bird",
  "Rabbit",
  "Parrot",
  "Budgie",
  "Pigeon",
  "Hamster",
  "Guinea pig",
  "Turtle",
] as const;
const mammals = [
  "Ferret",
  "Gerbil",
  "Chinchilla",
  "Mouse",
  "Rat",
  "Hedgehog",
  "Sugar glider",
  "Degu",
] as const;
const birds = [
  "Cockatiel",
  "Lovebird",
  "Canary",
  "Finch",
  "Cockatoo",
  "Macaw",
  "Conure",
  "Dove",
  "Quail",
  "Mynah",
] as const;
const reptiles = [
  "Tortoise",
  "Lizard",
  "Gecko",
  "Bearded dragon",
  "Iguana",
  "Chameleon",
  "Snake",
  "Frog",
  "Toad",
  "Salamander",
  "Newt",
] as const;
const farm = [
  "Chicken",
  "Duck",
  "Goose",
  "Turkey",
  "Peafowl",
  "Horse",
  "Pony",
  "Donkey",
  "Goat",
  "Sheep",
  "Pig",
  "Cow",
  "Alpaca",
  "Llama",
] as const;
const aquatic = ["Fish", "Axolotl", "Crab", "Crayfish", "Shrimp"] as const;
const invertebrates = [
  "Tarantula",
  "Scorpion",
  "Stick insect",
  "Praying mantis",
  "Snail",
] as const;

export const petTypeGroups = [
  { label: "Common pets", types: common },
  { label: "Small mammals", types: mammals },
  { label: "More birds", types: birds },
  { label: "Reptiles & amphibians", types: reptiles },
  { label: "Farm & outdoor pets", types: farm },
  { label: "Aquatic pets", types: aquatic },
  { label: "Invertebrates", types: invertebrates },
] as const;

export const petTypes = [
  ...common,
  ...mammals,
  ...birds,
  ...reptiles,
  ...farm,
  ...aquatic,
  ...invertebrates,
  "Other",
] as const;
