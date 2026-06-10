/* ==========================
   WORDATRO
   Infinite Vocabulary Roguelike
========================== */

let score = 0;
let gold = 10;

let ante = 1;
let target = 500;

let hands = 4;
let streak = 0;
let round = 1;

let chips = 0;
let mult = 1;

let selected = [];
let currentWord = null;

let ownedJokers = [];

/* ==========================
   WORD DATABASE
========================== */

const words = [

{
thai:"อาณาจักร",
difficulty:1,
correct:["Kingdom"]
},

{
thai:"ครองราชย์",
difficulty:2,
correct:["Reign"]
},

{
thai:"สถาปนา",
difficulty:2,
correct:["Establish","Found"]
},

{
thai:"รุ่งเรือง",
difficulty:3,
correct:["Prosperous","Flourishing"]
},

{
thai:"เอกราช",
difficulty:3,
correct:["Independence"]
},

{
thai:"รุกราน",
difficulty:2,
correct:["Invade"]
},

{
thai:"พระราชกรณียกิจ",
difficulty:4,
correct:[
"Royal Duties",
"Responsibility",
"Service"
]
},

{
thai:"เสด็จ",
difficulty:4,
correct:[
"Go",
"Travel",
"Royal Vocabulary"
]
}

];

const fakeAnswers = [

"Temple",
"River",
"Market",
"Army",
"Festival",
"Ocean",
"Mountain",
"Trade",
"Culture",
"Religion",
"Economy",
"Population",
"Bridge",
"Village",
"Road",
"Airport",
"School",
"Animal",
"Food"

];

/* ==========================
   JOKERS
========================== */

const jokerPool = [

{
name:"📖 Dictionary",
rarity:"common",
cost:5,
apply(){
mult += 1;
}
},

{
name:"🎓 Teacher",
rarity:"uncommon",
cost:10,
apply(){
chips += 25;
}
},

{
name:"🧠 Scholar",
rarity:"rare",
cost:15,
apply(){
mult += 2;
}
},

{
name:"🎯 Perfectionist",
rarity:"legendary",
cost:25,
apply(){
if(streak > 0){
mult *= 2;
}
}
}

];

/* ==========================
   DOM
========================== */

const scoreEl = document.getElementById("score");
const goldEl = document.getElementById("gold");

const anteEl = document.getElementById("ante");
const targetEl = document.getElementById("target");

const handsEl = document.getElementById("hands");
const streakEl = document.getElementById("streak");
const roundEl = document.getElementById("round");

const chipsEl = document.getElementById("chips");
const multEl = document.getElementById("mult");

const wordEl = document.getElementById("word");
const cardsEl = document.getElementById("cards");

const jokerSlots =
document.getElementById("jokerSlots");

const shopCards =
document.getElementById("shopCards");

const boosterCards =
document.getElementById("boosterCards");

const runLog =
document.getElementById("runLog");

/* ==========================
   HELPERS
========================== */

function shuffle(arr){

for(let i=arr.length-1;i>0;i--){

const j =
Math.floor(
Math.random()*(i+1)
);

[arr[i],arr[j]] =
[arr[j],arr[i]];

}

return arr;

}

function popup(text){

const p =
document.createElement("div");

p.className = "popup";

p.textContent = text;

p.style.left =
Math.random()*60 + 20 + "%";

p.style.top = "50%";

document
.getElementById("popupLayer")
.appendChild(p);

setTimeout(()=>{
p.remove();
},1000);

}

function log(text){

runLog.innerHTML +=
`<div>${text}</div>`;

runLog.scrollTop =
runLog.scrollHeight;

}

function updateUI(){

scoreEl.textContent = score;
goldEl.textContent = gold;

anteEl.textContent = ante;
targetEl.textContent = target;

handsEl.textContent = hands;
streakEl.textContent = streak;
roundEl.textContent = round;

chipsEl.textContent = chips;
multEl.textContent = mult;

}

/* ==========================
   WORD ROUND
========================== */

function startRound(){

selected = [];

chips = 0;
mult = 1;

currentWord =
words[
Math.floor(
Math.random()*words.length
)
];

wordEl.textContent =
currentWord.thai;

document
.getElementById(
"difficultyBadge"
)
.textContent =
"Difficulty " +
currentWord.difficulty;

let options = [];

currentWord.correct
.forEach(answer=>{

options.push({
text:answer,
correct:true
});

});

while(options.length < 6){

let fake =
fakeAnswers[
Math.floor(
Math.random()*fakeAnswers.length
)
];

if(
!options.some(
x=>x.text===fake
)
){

options.push({
text:fake,
correct:false
});

}

}

shuffle(options);

cardsEl.innerHTML = "";

options.forEach(option=>{

const card =
document.createElement("div");

card.className = "card";

card.textContent =
option.text;

card.onclick = ()=>{

if(selected.includes(option)){

selected =
selected.filter(
x=>x!==option
);

card.classList.remove(
"selected"
);

}else{

selected.push(option);

card.classList.add(
"selected"
);

}

};

cardsEl.appendChild(card);

});

updateUI();

}

/* ==========================
   SCORING
========================== */

function playHand(){

if(selected.length===0){

popup("SELECT");

return;

}

hands--;

const correctCount =
currentWord.correct.length;

const chosenCorrect =
selected.filter(
x=>x.correct
).length;

const chosenWrong =
selected.some(
x=>!x.correct
);

const missed =
chosenCorrect !== correctCount;

if(
chosenWrong ||
missed
){

streak = 0;

popup("MISS");

log(
"Incorrect answer."
);

updateUI();

checkEnd();

startRound();

return;

}

/* PERFECT */

streak++;

chips =
correctCount * 20 *
currentWord.difficulty;

mult =
correctCount +
currentWord.difficulty;

/* streak bonus */

if(streak >= 3){

mult += 2;

}

if(streak >= 5){

mult += 4;

}

/* jokers */

ownedJokers.forEach(
joker=>{
joker.apply();
}
);

const gain =
chips * mult;

score += gain;

gold +=
Math.floor(
gain/40
);

popup("+"+gain);

log(
currentWord.thai +
" +" +
gain
);

if(score >= target){

ante++;

target =
Math.floor(
target * 1.8
);

hands += 2;

popup("ANTE UP");

log(
"Reached Ante " +
ante
);

}

round++;

if(round % 3 === 0){

generateShop();

}

updateUI();

checkEnd();

startRound();

}

/* ==========================
   SHOP
========================== */

function generateShop(){

shopCards.innerHTML = "";

shuffle(jokerPool);

jokerPool
.slice(0,3)
.forEach(joker=>{

const card =
document.createElement("div");

card.className =
"shopCard " +
joker.rarity;

card.innerHTML = `
<h3>${joker.name}</h3>
<p>${joker.cost} Gold</p>
`;

card.onclick = ()=>{

if(gold < joker.cost){

popup("NO GOLD");

return;

}

gold -= joker.cost;

ownedJokers.push(joker);

renderJokers();

card.remove();

updateUI();

};

shopCards.appendChild(card);

});

}

/* ==========================
   JOKERS
========================== */

function renderJokers(){

jokerSlots.innerHTML = "";

ownedJokers.forEach(joker=>{

const card =
document.createElement("div");

card.className =
"joker " +
joker.rarity;

card.innerHTML = `
<h3>${joker.name}</h3>
`;

jokerSlots.appendChild(card);

});

}

/* ==========================
   BOOSTERS
========================== */

function generateBooster(){

boosterCards.innerHTML = "";

const card =
document.createElement("div");

card.className =
"booster";

card.innerHTML =
`
<h3>🎁 Booster</h3>
<p>5 Gold</p>
`;

card.onclick = ()=>{

if(gold < 5){

popup("NO GOLD");

return;

}

gold -= 5;

const reward =
Math.floor(
Math.random()*200
)+50;

score += reward;

popup(
"+" + reward
);

updateUI();

};

boosterCards.appendChild(card);

}

/* ==========================
   END GAME
========================== */

function checkEnd(){

if(hands > 0){

return;

}

if(score >= target){

hands = 4;

return;

}

alert(
"RUN OVER\n\n" +
"Score: " +
score +
"\nAnte: " +
ante
);

location.reload();

}

/* ==========================
   BUTTONS
========================== */

document
.getElementById(
"playHand"
)
.addEventListener(
"click",
playHand
);

document
.getElementById(
"skipWord"
)
.addEventListener(
"click",
()=>{

hands--;

streak = 0;

checkEnd();

startRound();

updateUI();

}
);

document
.getElementById(
"rerollShop"
)
.addEventListener(
"click",
()=>{

if(gold < 3){

popup("NO GOLD");

return;

}

gold -= 3;

generateShop();

updateUI();

}
);

/* ==========================
   START
========================== */

generateBooster();
generateShop();
startRound();
updateUI();