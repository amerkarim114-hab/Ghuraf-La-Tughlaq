// Same logic as the reel: each "No" click changes the No text and makes "Yes" 1.5x bigger. "Yes" opens the happy page.
const messages = ["No", "Really sure??", "Are you positive?", "Pookie please...", "Just think about it!", "If you say no, I will be really sad...", "I will be very sad...", "I will be very very very sad...", "Ok fine, I will stop asking...", "Just kidding, say yes please!"];
let messageIndex = 0;
const yes = document.getElementById("yes"), no = document.getElementById("no"), pet = document.getElementById("pet");
function handleNoClick() {
  messageIndex = (messageIndex + 1) % messages.length;
  no.textContent = messages[messageIndex];
  const currentSize = parseFloat(getComputedStyle(yes).fontSize);
  yes.style.fontSize = `${currentSize * 1.5}px`;
  pet.style.transform = `scale(${Math.max(.6, 1 - messageIndex * .04)})`; pet.classList.toggle("sad", messageIndex > 2);
  no.style.transform = `translate(${(Math.random() - .5) * 30}px, ${(Math.random() - .5) * 20}px)`; // my addition: the No button dodges a little
}
function handleYesClick() {
  document.getElementById("ask").hidden = true; document.getElementById("done").hidden = false;
  const box = document.getElementById("hearts"); box.innerHTML = "";
  for (let i = 0; i < 40; i++) { const s = document.createElement("span"); s.textContent = ["❤️", "💖", "💗", "💕"][i % 4]; s.style.left = Math.random() * 100 + "vw"; s.style.animationDelay = Math.random() * 2 + "s"; box.appendChild(s); }
}
yes.addEventListener("click", handleYesClick); no.addEventListener("click", handleNoClick);
document.getElementById("again").addEventListener("click", () => { location.reload(); });
