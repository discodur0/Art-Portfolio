const SITE = {
  name: "Jimi Bordeaux",                       // shown in the header and footer
  tabTitle: "Jimi Bordeaux | Art Portfolio", // shown on the browser tab (leave "" to use name)
  email: "jimi_bordeaux@yahoo.com",                // only shown if the form fails to send
  formKey: "65fb246f-e3e2-4030-aa46-d249327e328e",    // free key from web3forms.com (see README)
  bluesky: "https://bsky.app/profile/discoduro.bsky.social",
  instagram: "https://instagram.com/jimi_bordeaux",
  github: "https://github.com/discodur0",
};

const GALLERIES = {
  traditional: {
    title: "Traditional",
    works: [
      { file: "passionflowers.jpg", title: "Passion Flowers.", year: 2017, medium: " Watercolor on Paper, 13 x 19 in" },
	  { file: "moderngeisha.jpg", title: "Modern Geisha #1", year: 2018, medium: "Watercolor on paper, 22 x 30 in" },
      { file: "inandaround.jpg", title: "In and Around the Lake", year: 2018, medium: "Watercolor on paper, 20 x 26 in" },
	  { file: "lastmeal.jpg", title: "The Last Meal.", year: 2018, medium: "Photograph, (8) 8 x 10 in" },
	  { file: "wizard.jpg", title: "Wizard of Oz", year: 2018, medium: "Charcoal on paper, 12 x 18 in" },
	  { file: "drowning.jpg", title: "Drowning Girl with Cheetoes.", year: 2018, medium: " Mixed Media- Acrylic, Ink, Cheeto Dust, 12 x 12 in" },
	  { file: "godzilla.jpg", title: "GO.JI.RA.", year: 2019, medium: "Copic on panel, 12 x 12 in" },
    ],
  },
  digital: {
    title: "Digital",
    works: [
	  { file: "greater2.png", title: "Greater Lemon Pledge", year: 2019, medium: "Adobe Illustrator, 1706 x 2063 px" },
      { file: "hulk1.jpg", title: "Hulk Smash!", year: 2019, medium: "Paint Tool SAI, 576 x 576 px" },
	  { file: "kingsandkastles.png", title: "Kings And Kastles", year: 2020, medium: "Procreate/Illustrator, 3000 x 3000 px" },
	  { file: "arisu.jpg", title: "Arisu the Ringside Announcer", year: 2021, medium: "Procreate, 2089 x 2400 px" },
	  { file: "mariya.png", title: "Study of Mariya", year: 2021, medium: "Procreate, 3000 x 3000 px" },
	  { file: "miki.png", title: "Study of Miki", year: 2021, medium: "Procreate, 3000 x 3000 px" },
	  { file: "myson.jpg", title: "Myson", year: 2021, medium: "Procreate, 2000 x 2000 px" },
	  { file: "rekkiboy.jpg", title: "Rekki Boy", year: 2021, medium: "Procreate, 2000 x 2000 px" },
	  { file: "tigermask.png", title: "Tiger Mask", year: 2023, medium: "Procreate, 3000 x 3000 px" },
	  { file: "venom.png", title: "El Archno takes on El Venemoide", year: 2023, medium: "Clip Studio Paint, 2160 x 2160 px" },
	  { file: "ratproblem.png", title: "Rat Problem", year: 2025, medium: "Procreate, 900 x 900 px" },
    ],
  },
  pixelart: {
    title: "Pixel Art",
    works: [
      { file: "7up.png", title: "7-UP", year: 2019, medium: "MS Paint, 48 x 48 px"},
	  { file: "selfie.png", title: "Metal Slug Self-Portrait", year: 2020, medium: "Aseprite, 128 x 160 px"},
	  { file: "nas2.png", title: "Legend of Zelda I-5", year: 2021, medium: "Aseprite, 276 x 176 px"},
	  { file: "mariya.png", title: "Mariya Takeuchi- Sweetest Feeling", year: 2021, medium: "Aseprite, 110 x 110 px"},
	  { file: "kelda2.gif", title: "Kelda", year: 2021, medium: "Aseprite, 128 x 128 px"},
	  { file: "talkingheads.gif", title: "Screenshot of Game Grumps- Joint Justice", year: 2021, medium: "Aseprite, 320 x 176 px"},
	  { file: "ageofashes2.png", title: "Pathfinder: Age of Ashes 1", year: 2021, medium: "Aseprite, 160 x 144 px"},
	  { file: "machop1.png", title: "Machop for TCGND+", year: 2024, medium: "Aseprite, 64 x 48 px"},
	  { file: "machamp1.png", title: "Machamp for TCGND+", year: 2024, medium: "Aseprite, 64 x 48 px" },
	  { file: "electrode1.png", title: "Electrode for TCGND+", year: 2024, medium: "Aseprite, 64 x 48 px" },
	  { file: "starfox.png", title: "Star Fox", year: 2025, medium: "Aseprite, 200 x 100" },
      { file: "fallingdevil1.png", title: "Falling Devil #2", year: 2025, medium: "Aseprite, 400 x 1400 px" },
    ],
  },
};
