// Fun facts: click the smile on the opening screen to see one at random.
// To add, change or remove a fact, edit the lines between the square brackets.
var FUN_FACTS = [
  "I once helped present research to the mayor of Taipei.",
  "I’d never played ice hockey before college. Now I’m a right wing at Penn.",
  "I’m a certified barista, and yes, I drink coffee every day.",
  "I’ve made croissants completely from scratch.",
  "I can say hi in three languages: hi, 안녕 and 你好.",
  "My favorite color is beige. You may have noticed.",
  "I grew up in Hong Kong, and I still love getting to know a city on foot.",
  "Anything chocolate? Always. No further questions."
];

document.addEventListener("DOMContentLoaded", function () {
  var button = document.querySelector(".smile-btn");
  var line = document.querySelector(".fact");
  if (!button || !line || !FUN_FACTS.length) return;
  var left = [], last = "", timer;
  // Go through every fact in a random order before any repeats
  function next() {
    if (!left.length) {
      left = FUN_FACTS.slice();
      if (left.length > 1) left = left.filter(function (f) { return f !== last; });
    }
    last = left.splice(Math.floor(Math.random() * left.length), 1)[0];
    return last;
  }
  button.addEventListener("click", function () {
    line.textContent = next();
    line.classList.remove("in", "hint");
    void line.offsetWidth;
    line.classList.add("in");
    button.classList.add("winking");
    clearTimeout(timer);
    timer = setTimeout(function () { button.classList.remove("winking"); }, 700);
  });
});
