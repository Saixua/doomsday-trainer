// ==========================================
// Phase 2, Step 1: Hooking up the HTML & Generating a Date
// ==========================================

const dateText = document.getElementById("date-text");

let currentDate = null;
let currentMode = "full";

let wins = 0;
let losses = 0;

function updateScoreBoard() {
  const winText = wins === 1 ? "win" : "wins";
  const lossText = losses === 1 ? "loss" : "losses";
  document.getElementById("score-text").innerHTML = `${wins} ${winText} &bull; ${losses} ${lossText}`;
}

const modeBtns = document.querySelectorAll(".mode-btn");
modeBtns.forEach((btn) => {
  btn.addEventListener("click", (e) => {
    // UI update for active state
    modeBtns.forEach(b => b.classList.remove("active"));
    e.target.classList.add("active");
    
    // Logic reset
    currentMode = e.target.getAttribute("data-mode");
    wins = 0;
    losses = 0;
    updateScoreBoard();
    currentDate = null;
    
    const feedbackText = document.getElementById("feedback");
    feedbackText.innerText = "Ready!";
    feedbackText.classList.remove("correct", "incorrect");
    feedbackText.classList.add("hidden");
    
    // Auto-generate next date
    generateRandomDate();
    
    // Update Cheat Sheet UI
    document.getElementById("cheat-days").style.display = currentMode === "century" ? "none" : "block";
    document.getElementById("cheat-century").style.display = (currentMode === "full" || currentMode === "century") ? "block" : "none";
    document.getElementById("cheat-year").style.display = (currentMode === "full" || currentMode === "year") ? "block" : "none";
    document.getElementById("cheat-anchors").style.display = (currentMode === "full" || currentMode === "target") ? "block" : "none";
    document.getElementById("cheat-examples").style.display = currentMode === "full" ? "block" : "none";
  });
});

function generateRandomDate() {
  const startYear = 1;
  const endYear = 2099;
  
  const randomYear = Math.floor(Math.random() * (endYear - startYear + 1)) + startYear;
  const randomMonth = Math.floor(Math.random() * 12) + 1;
  
  const daysInMonth = { 1: 31, 2: isLeapYear(randomYear) ? 29 : 28, 3: 31, 4: 30, 5: 31, 6: 30, 7: 31, 8: 31, 9: 30, 10: 31, 11: 30, 12: 31 };
  const randomDay = Math.floor(Math.random() * daysInMonth[randomMonth]) + 1;

  currentDate = {
    year: randomYear,
    month: randomMonth,
    day: randomDay
  };

  if (currentMode === "full") {
    dateText.innerText = `${currentDate.month} / ${currentDate.day} / ${currentDate.year}`;
  } else if (currentMode === "century") {
    const century = Math.floor(randomYear / 100);
    dateText.innerText = `${century}00s`; // e.g. 1400s
  } else if (currentMode === "year") {
    const lastTwo = String(randomYear % 100).padStart(2, '0');
    dateText.innerText = `'${lastTwo}`; // e.g. '58
  } else if (currentMode === "target") {
    const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const yearDoomsday = calculateYearDoomsday(randomYear);
    dateText.innerHTML = `<span style="font-size:0.4em; display:block; color:#94a3b8; margin-bottom:5px; text-transform:uppercase; letter-spacing:1px;">Doomsday is ${dayNames[yearDoomsday]}</span>${currentDate.month} / ${currentDate.day}`;
  }
}



// ==========================================
// Phase 2, Step 2: Conway's Doomsday Math
// ==========================================

function isLeapYear(year) {
  // A year is a leap year if it is divisible by 4.
  // BUT if it's a century (ends in 00), it must be divisible by 400.
  return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
}

function getCenturyAnchor(year) {
  const century = Math.floor(year / 100);
  const centuryRemainder = century % 4;
  if (centuryRemainder === 0) return 2; // Tuesday
  if (centuryRemainder === 1) return 0; // Sunday
  if (centuryRemainder === 2) return 5; // Friday
  return 3; // Wednesday
}

function getYearShift(year) {
  const lastTwoDigits = year % 100;
  let t = lastTwoDigits;
  if (t % 2 !== 0) t += 11;
  t = t / 2;
  if (t % 2 !== 0) t += 11;
  
  let nextMultipleOf7 = Math.ceil(t / 7) * 7;
  return nextMultipleOf7 - t;
}

function calculateYearDoomsday(year) {
  return (getCenturyAnchor(year) + getYearShift(year)) % 7;
}

function calculateDayOfWeek(year, month, day) {
  const yearDoomsday = calculateYearDoomsday(year);

  // 3. Find the Month's Anchor Date (Using the improved custom shortcuts!)
  const monthAnchors = {
    1: 3,  // Always Jan 3
    2: 0,  // Always Feb 0 (which is Jan 31)
    3: 0,  // Always Mar 0 (which is the last day of Feb)
    4: 4,
    5: 9,
    6: 6,
    7: 11,
    8: 8,
    9: 5,
    10: 10,
    11: 7,
    12: 12
  };

  const anchorForThisMonth = monthAnchors[month];

  // 4. Calculate the final day
  let finalDay = (yearDoomsday + (day - anchorForThisMonth)) % 7;
  
  // 5. The Leap Year Jan/Feb Adjustment!
  // If we used the Jan 3 or Feb 0 anchors in a leap year, our answer is 1 day too far forward.
  if (isLeapYear(year) && (month === 1 || month === 2)) {
    finalDay -= 1;
  }
  
  // Fix negative remainders in JS
  finalDay = (finalDay + 7) % 7;

  return finalDay;
}

// ==========================================
// Extras: The Rules Modal
// ==========================================
const infoBtn = document.getElementById("info-btn");
const rulesModal = document.getElementById("rules-modal");
const closeModalBtn = document.getElementById("close-modal-btn");

// Open modal when info button is clicked
infoBtn.addEventListener("click", () => {
  rulesModal.classList.remove("hidden");
});

// Close modal when X button is clicked
closeModalBtn.addEventListener("click", () => {
  rulesModal.classList.add("hidden");
});

// Close modal if user clicks outside the modal box
rulesModal.addEventListener("click", (e) => {
  if (e.target === rulesModal) {
    rulesModal.classList.add("hidden");
  }
});

// ==========================================
// Phase 3: The Game Loop & Scoring
// ==========================================

const feedbackText = document.getElementById("feedback");
const dayButtons = document.querySelectorAll(".day-btn");

// Loop through all 7 of our day buttons
dayButtons.forEach((btn) => {
  // Add a click listener to each one
  btn.addEventListener("click", () => {
    
    // 1. If there's no random date generated yet, do nothing!
    if (!currentDate) return;

    // 2. Figure out what day the user just guessed
    // We use parseInt() to turn the string "0" into a real math number 0.
    const guessedDay = parseInt(btn.getAttribute("data-day"));

    // 3. Ask our math functions for the TRUE answer depending on the game mode
    let correctDay;
    if (currentMode === "full") {
      correctDay = calculateDayOfWeek(currentDate.year, currentDate.month, currentDate.day);
    } else if (currentMode === "century") {
      correctDay = getCenturyAnchor(currentDate.year);
    } else if (currentMode === "year") {
      correctDay = getYearShift(currentDate.year) % 7; 
      correctDay = (correctDay + 7) % 7; // Safety for negatives
    } else if (currentMode === "target") {
      correctDay = calculateDayOfWeek(currentDate.year, currentDate.month, currentDate.day);
    }

    if (guessedDay === correctDay) {
      // Correct!
      wins++;
      feedbackText.innerText = "Correct!";
      feedbackText.className = "feedback correct"; // Changes the CSS color to green
    } else {
      // Incorrect!
      losses++;
      // Let's find the name of the correct day so we can tell them
      const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      feedbackText.innerText = `Wrong! It was ${dayNames[correctDay]}.`;
      feedbackText.className = "feedback incorrect"; // Changes the CSS color to red
    }

    // 5. Update the score board
    updateScoreBoard();

    // 6. Generate a new date after a 2-second delay so they can read the feedback!
    setTimeout(() => {
      generateRandomDate();
      feedbackText.classList.add("hidden");
    }, 2000);
  });
});

// Auto-start the game on load
generateRandomDate();
