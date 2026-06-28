/* ============================================================
   PICTURE SETS  🖼️
   ------------------------------------------------------------
   Each "theme" is one set of cards the player can choose on the
   start screen. The two photo sets (Animals, Cars) were made by
   slicing the collages you provided into individual pictures,
   saved in photos/animals/ and photos/cars/ (named 01.jpg, 02.jpg ...).

   TO ADD MORE PICTURES TO A SET:
   • Drop more .jpg files into that set's folder, numbered in
     sequence (e.g. 19.jpg, 20.jpg), then increase its "count" below.

   TO ADD A WHOLE NEW SET:
   • Copy one of the blocks below, give it a new key, label, icon,
     a folder, and a count. It will appear on the start screen
     automatically.
   ============================================================ */

const THEMES = {
  animals: {
    label: 'Animals',
    icon: '🐾',
    dir: 'photos/animals/',
    count: 18,                       // number of NN.jpg files in that folder
    // emoji used only if a level needs more pictures than the set has
    fallback: ['🐶', '🐱', '🐰', '🐼', '🦊', '🐨', '🦁', '🐸', '🐵', '🐧'],
  },
  cars: {
    label: 'Vehicles',
    icon: '🚗',
    dir: 'photos/cars/',
    count: 18,
    fallback: ['🚗', '🚒', '🚑', '🚓', '🚌', '🚜', '🚚', '🏍️', '🚁', '⛵️'],
  },
  fun: {
    label: 'Fun',
    icon: '🌈',
    dir: null,                       // no photos — this set is all emoji
    count: 0,
    fallback: ['🍎', '🍌', '🍓', '🍇', '⭐️', '🌈', '🎈', '🦋', '🌸', '🍦',
               '🐶', '🐱', '🚀', '⚽️', '🌟', '🍉', '🐢', '🦄', '🐧', '🍩'],
  },
};
