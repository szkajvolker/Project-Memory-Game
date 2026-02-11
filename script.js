const hintCount = document.querySelector(".hint");

let cards = [];

let matchedCard = 0;
let cardOne, cardTwo;
let disableDeck = true;
let countDown = 1 * 60;
let timerInterval;
let helpButtonEnabled = false;
let isPlaying = false;
let remainingHintCount = 5;

const difficulties = {
  easy: { rows: 3, cols: 4, pairs: 4, images: 4, time: 2 * 60 },
  medium: { rows: 4, cols: 4, pairs: 8, images: 8, time: 3 * 60 },
  hard: { rows: 6, cols: 6, pairs: 18, images: 8, time: 5 * 60 },
  insane: { rows: 8, cols: 8, pairs: 32, images: 8, time: 8 * 60 },
};

let currentDifficulty = "medium";

const btnStart = document.querySelector(".button");
const btnHelp = document.querySelector(".help-button");
const difficultySelect = document.getElementById("difficulty");

function checkTime() {
  if (countDown > difficulties[currentDifficulty].time) {
    countDown = difficulties[currentDifficulty].time;
  }
}

function generateCards(difficulty) {
  const cardsContainer = document.querySelector(".cards");
  const { rows, cols } = difficulties[difficulty];

  cardsContainer.innerHTML = "";

  const totalCards = rows * cols;

  for (let i = 0; i < totalCards; i++) {
    const cardElement = document.createElement("li");
    cardElement.classList.add("card");

    cardElement.innerHTML = `
            <div class="view front-view">
                <span class="material-icons">question_mark</span>
            </div>
            <div class="view back-view">
                <img src="images/img-1.png" alt="card-img" />
            </div>
        `;

    cardsContainer.appendChild(cardElement);
  }

  cardsContainer.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
  cardsContainer.style.gridTemplateRows = `repeat(${rows}, 1fr)`;

  cards = document.querySelectorAll(".card");

  cards.forEach((card) => {
    card.addEventListener("click", flipCard);
  });
}

function setDifficulty(level) {
  currentDifficulty = level;
  countDown = difficulties[level].time;
  generateCards(level);
  shuffleCard();
  resetGame();
  console.log(currentDifficulty);
}

function init() {
  generateCards(currentDifficulty);
  shuffleCard();

  disableDeck = true;
  btnHelp.disabled = true;
  cards.forEach((card) => {
    card.classList.remove("flip");
  });
}

function resetTimer() {
  countDown = difficulties[currentDifficulty].time;
}

function resetGame() {
  isPlaying = false;
  document.body.classList.remove("playing");
  remainingHintCount = 5;
  resetTimer();
  btnStart.disabled = false;
  btnStart.textContent = "Start Game";
  hintCount.textContent = remainingHintCount;
  clearInterval(timerInterval);
  document.getElementById("timer").textContent = "--:--";
  cards.forEach((card) => {
    card.classList.remove("flip");
  });
}

function addTime() {
  countDown += 10;
  checkTime();
}

function takeTime() {
  countDown -= 2;
}

function startGame() {
  disableDeck = false;
  isPlaying = true;
  remainingHintCount = 5;
  document.body.classList.add("playing");
  timerInterval = setInterval(updateTimer, 1000);
  btnStart.textContent = "Give Up";
  shuffleCard();
  showCards(1000);
}

function giveUpGame() {
  if (confirm("Are you sure giving up?")) {
    clearInterval(timerInterval);
    alert("Gave up");
    resetGame();
  }
}

function updateTimer() {
  let minutes = Math.floor(countDown / 60);
  let seconds = countDown % 60;

  minutes = minutes < 10 ? "0" + minutes : minutes;
  seconds = seconds < 10 ? "0" + seconds : seconds;

  document.getElementById("timer").innerHTML = minutes + ":" + seconds;
  if (!helpButtonEnabled) {
    btnHelp.disabled = false;
    helpButtonEnabled = true;
  }

  if (countDown > 0) {
    countDown--;
  } else {
    clearInterval(timerInterval);
    alert("Times up!");
    disableDeck = true;
    btnStart.disabled = false;

    resetGame();
  }
}

function flipCard(e) {
  let clickedCard = e.target;
  if (clickedCard !== cardOne && !disableDeck) {
    clickedCard.classList.add("flip");
    if (!cardOne) {
      return (cardOne = clickedCard);
    }
    cardTwo = clickedCard;
    disableDeck = true;
    let cardOneImg = cardOne.querySelector("img").src,
      cardTwoImg = cardTwo.querySelector("img").src;
    matchCards(cardOneImg, cardTwoImg);
  }
}

function matchCards(img1, img2) {
  if (img1 === img2) {
    addTime();
    matchedCard++;

    if (matchedCard == difficulties[currentDifficulty].pairs) {
      setTimeout(() => {
        alert("You WON!!!!");
        clearInterval(timerInterval);
        resetGame();
      }, 2000);
    }

    cardOne.removeEventListener("click", flipCard);
    cardTwo.removeEventListener("click", flipCard);
    cardOne = cardTwo = "";
    return (disableDeck = false);
  } else {
    takeTime();
  }

  setTimeout(() => {
    cardOne.classList.add("shake");
    cardTwo.classList.add("shake");
  }, 300);

  setTimeout(() => {
    cardOne.classList.remove("shake", "flip");
    cardTwo.classList.remove("shake", "flip");
    cardOne = cardTwo = "";
    disableDeck = false;
  }, 1000);
}

function showCards(time) {
  cards.forEach((card) => {
    card.classList.add("flip");
    setTimeout(() => {
      card.classList.remove("flip");
    }, time);
  });
}

function help() {
  if (remainingHintCount <= 1) {
    console.log("No more hint");
    btnHelp.disabled = true;
  }
  showCards(2000);
  remainingHintCount--;
  hintCount.textContent = remainingHintCount;
}

function shuffleCard() {
  matchedCard = 0;
  cardOne = cardTwo = "";
  disableDeck = false;

  const { pairs, images } = difficulties[currentDifficulty];

  let arr = [];
  for (let i = 1; i <= images; i++) {
    const timesToAdd = Math.ceil((pairs * 2) / images);
    for (let j = 0; j < timesToAdd && arr.length < pairs * 2; j++) {
      arr.push(i);
    }
  }

  arr = arr.slice(0, pairs * 2);

  arr.sort(() => (Math.random() > 0.5 ? 1 : -1));

  cards.forEach((card, index) => {
    card.classList.remove("flip");
    let imgTag = card.querySelector("img");
    if (arr[index]) {
      imgTag.src = `images/img-${arr[index]}.png`;
    }
    card.addEventListener("click", flipCard);
  });
}

btnStart.addEventListener("click", () => {
  if (isPlaying) {
    giveUpGame();
  } else {
    startGame();
  }
});

btnHelp.addEventListener("click", help);

difficultySelect.addEventListener("change", (e) => {
  setDifficulty(e.target.value);
});

init();
