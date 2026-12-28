// surface gravity in m/s^2
const EARTH = 9.81;
const PLANETS = {
  "Moon": 1.62,
  "Mercury": 3.7,
  "Venus": 8.87,
  "Earth": EARTH,
  "Mars": 3.72,
  "Jupiter": 24.79,
  "Saturn": 10.44,
  "Uranus": 8.69,
  "Neptune": 11.15,
  "Pluto (dwarf planet)": 0.62
};
const GAS_PLANETS = ["Jupiter", "Saturn", "Uranus", "Neptune"];

const sections = document.querySelectorAll("section");
const jumpInputs = document.querySelectorAll(".jump-input");
const massSlider = document.getElementById("mass");
const sizeSlider = document.getElementById("size");
const guessSlider = document.getElementById("guess");
const planetSelect = document.getElementById("planet");

let currentSection = 0;
let jumpHeight = 40; // cm, on Earth

function setText(id, text) {
  document.getElementById(id).textContent = text;
}

function formatHeight(cm) {
  if (cm < 100) {
    return Math.round(cm) + " cm";
  }
  return (cm / 100).toFixed(2) + " m";
}

function heightOn(gravity) {
  return jumpHeight * EARTH / gravity;
}

// seconds spent in the air
function airTime(gravity) {
  const takeoffSpeed = Math.sqrt(2 * EARTH * jumpHeight / 100);
  return 2 * takeoffSpeed / gravity;
}

// draws the jumpers side by side. each one is [name, gravity]
function showJumpers(stageId, list) {
  const weakest = Math.min(...list.map(([name, gravity]) => gravity));

  document.getElementById(stageId).innerHTML = list.map(([name, gravity]) => `
    <div class="lane">
      <div class="air">
        <img src="stickman.png" alt="" style="bottom: calc((100% - 50px) * ${weakest / gravity})">
      </div>
      ${name}<br><b>${formatHeight(heightOn(gravity))}</b>
    </div>`).join("");
}

// refresh all the text and whichever stage is on screen
function update() {
  // gravity sliders
  const builtGravity = massSlider.value / sizeSlider.value ** 2;
  setText("mass-value", massSlider.value);
  setText("size-value", sizeSlider.value);
  setText("gravity-value", builtGravity.toFixed(2));

  // moon guess
  const guess = Number(guessSlider.value);
  setText("guess-value", `${guess}× as high (${guess * 100}%)`);

  if (guess === 6) {
    setText("verdict", "Exactly! It seems we have an astronaut on our hands.");
  } else if (guess === 5 || guess === 7) {
    setText("verdict", "Well, that was close! It’s actually about 6×.");
  } else {
    setText("verdict", "Not quite. It’s about 6×.");
  }

  setText("my-jump", `Remember your jump on Earth? You reached ${formatHeight(jumpHeight)}. On the Moon that takeoff would carry you about ${formatHeight(heightOn(PLANETS.Moon))}, and you’d be in the air for ${airTime(PLANETS.Moon).toFixed(1)} seconds instead of ${airTime(EARTH).toFixed(1)}.`);

  // planet picker
  const planet = planetSelect.value;
  const gravity = PLANETS[planet];
  setText("result", `${planet}: about ${formatHeight(heightOn(gravity))} high, with ${airTime(gravity).toFixed(1)} seconds in the air.`);
  setText("gas-note", GAS_PLANETS.includes(planet) ? `${planet} has no solid ground, so imagine a platform at cloud level.` : "");

  // only draw the section we're looking at
  const earth = ["Earth", EARTH];
  const moon = ["Moon", PLANETS.Moon];

  if (currentSection === 1) {
    showJumpers("gravity-stage", [earth, ["Your planet", EARTH * builtGravity]]);
  } else if (currentSection === 4) {
    showJumpers("moon-stage", [earth, ["Your guess", EARTH / guess], moon]);
  } else if (currentSection === 5) {
    showJumpers("mine-stage", [earth, moon]);
  } else if (currentSection === 6) {
    showJumpers("planet-stage", [earth, [planet, gravity]]);
  }
}

function goToSection(number) {
  sections[currentSection].classList.remove("active");
  currentSection = number;
  sections[currentSection].classList.add("active");

  document.getElementById("progress").value = currentSection + 1;
  document.getElementById("back").hidden = currentSection === 0;
  jumpInputs.forEach(input => input.value = jumpHeight);

  update();
  window.scrollTo(0, 0);
}

// set up
for (const name in PLANETS) {
  planetSelect.add(new Option(name));
}

document.querySelectorAll(".next").forEach(button => {
  button.addEventListener("click", () => goToSection(currentSection + 1));
});
document.getElementById("back").addEventListener("click", () => goToSection(currentSection - 1));
document.getElementById("restart").addEventListener("click", () => goToSection(0));

[massSlider, sizeSlider, guessSlider, planetSelect].forEach(control => {
  control.addEventListener("input", update);
});

jumpInputs.forEach(input => {
  input.addEventListener("input", () => {
    const value = Number(input.value);
    if (value >= 5 && value <= 150) {
      jumpHeight = value;
      update();
    }
  });
  // snap back if they typed something silly
  input.addEventListener("change", () => input.value = jumpHeight);
});

goToSection(0);
