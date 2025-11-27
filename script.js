// ---------------- CONFIG ----------------
const OWNER_WHATSAPP = "2349151594935"; // replace with owner number (no +)
const BANK_DETAILS = {
  accountName: "TastyBite Ltd",
  bankName: "Palmpay",
  accountNumber: "9151594945",
  currencySymbol: "₦"
};
const STORAGE_KEY = "tastybite_cart_v2";
// -----------------------------------------

// ---------------- SAMPLE MENU ----------------
const FOODS = [
  { id: "food1", name: "Jollof Rice", price: 500, img: "images/jollof-rice.png" },
  { id: "food2", name: "Fried Rice", price: 500, img: "images/fried-rice.png" },
  { id: "food3", name: "Spaghetti", price: 700, img: "images/spaghetti.png" },
  { id: "food4", name: "Pounded Yam", price: 500, img: "images/pounded-yam.png" },
  { id: "food5", name: "Amala", price: 500, img: "images/amala.png" },
  { id: "food6", name: "Ewedu", price: 0, img: "images/ewedu.png" },
  { id: "food7", name: "Gbegiri", price: 0, img: "images/gbegiri.png" },
  { id: "food8", name: "Egusi", price: 0,  img: "images/egusi.png" }
];

const PROTEINS = [
  { id: "prot1", name: " Grilled Chicken", price: 3500, img: "images/grilled-chicken.png" },
  { id: "prot2", name: "Beef ", price: 500, img: "images/beef.png" },
  { id: "prot3", name: "Fried Fish", price: 2500, img: "images/fried-fish.png" },
  { id: "prot4", name: "Titus Fish", price: 3000, img: "images/titus-fish.png" },
  { id: "prot5", name: "Ogunfe", price: 1500, img: "images/ogunfe.png" },
  { id: "prot5", name: "Egg", price: 300, img: "images/egg.png" },
  { id: "prot5", name: "Gizzard", price: 1500, img: "images/gizzard.png" },
  { id: "prot5", name: "Kpomo", price: 500, img: "images/kpomo.png" }
];

const DRINKS = [
  { id: "drink1", name: "Malt", price: 800, img: "images/malt.png" },
  { id: "drink2", name: "Active Chivita", price: 1500, img: "images/active-chivita.png" },
  { id: "drink3", name: "Bottle Water", price: 300, img: "images/bottle-water.png" },
  { id: "drink4", name: "Coke", price: 500, img: "images/coke.png" }
];
// ------------------------------------------------

// DOM refs
const foodsList = document.getElementById("foods-list");
const proteinsList = document.getElementById("proteins-list");
const drinksList = document.getElementById("drinks-list");
const summaryList = document.getElementById("summary-list");
const summaryTotalEl = document.getElementById("summary-total");
const openCheckoutBtn = document.getElementById("openCheckout");
const checkoutModal = document.getElementById("checkout-modal");
const modalBackdrop = document.getElementById("modal-backdrop");
const closeModalBtn = document.getElementById("close-modal");
const modalTotal = document.getElementById("modal-total");
const acctNameEl = document.getElementById("acct-name");
const bankNameEl = document.getElementById("bank-name");
const acctNumberEl = document.getElementById("acct-number");
const paidBtn = document.getElementById("paid-btn");
const editCartBtn = document.getElementById("edit-cart");
const payerNameInput = document.getElementById("payer-name");
const noteInput = document.getElementById("note");
const clearAllBtn = document.getElementById("clearAll");
const orderNowButtons = [document.getElementById("orderNow"), document.getElementById("jumpToMenu")].filter(Boolean);

// init bank details & year
acctNameEl.textContent = BANK_DETAILS.accountName;
bankNameEl.textContent = BANK_DETAILS.bankName;
acctNumberEl.textContent = BANK_DETAILS.accountNumber;
document.getElementById("year").textContent = new Date().getFullYear();

// ---------------- CART ----------------
let cart = loadCart();

function loadCart(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  }catch(e){
    console.error("loadCart err", e);
    return {};
  }
}

function saveCart(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  renderSummary();
}

function addToCart(item, category){
  if(cart[item.id]){
    cart[item.id].qty += 1;
  } else {
    cart[item.id] = { id: item.id, name: item.name, price: item.price, qty: 1, category };
  }
  saveCart();
}

function removeFromCart(id){
  if(!cart[id]) return;
  delete cart[id];
  saveCart();
}

function setQty(id, qty){
  if(!cart[id]) return;
  if(qty <= 0) removeFromCart(id);
  else cart[id].qty = qty;
  saveCart();
}

function clearCart(){
  cart = {};
  saveCart();
}

function cartTotal(){
  let totalKobo = 0;
  for(const it of Object.values(cart)){
    totalKobo += Math.round(it.price * 100) * it.qty;
  }
  return (totalKobo / 100).toFixed(2);
}

function displayCurrency(n){
  return `${BANK_DETAILS.currencySymbol}${Number(n).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})}`;
}

// ---------------- RENDER UI ----------------
function createCard(item, category){
  const wrapper = document.createElement("div");
  wrapper.className = "card";

  const thumb = document.createElement("div");
  thumb.className = "thumb";
  const img = document.createElement("img");
  img.src = item.img;
  img.alt = item.name;
  thumb.appendChild(img);

  const meta = document.createElement("div");
  meta.className = "meta";
  const h5 = document.createElement("h5");
  h5.textContent = item.name;
  const price = document.createElement("p");
  price.textContent = displayCurrency(item.price);
  meta.appendChild(h5);
  meta.appendChild(price);

  const controls = document.createElement("div");
  controls.className = "controls";

  const selectBtn = document.createElement("button");
  selectBtn.className = "select-btn ripple";
  selectBtn.textContent = cart[item.id] ? `Added (${cart[item.id].qty})` : "Add";
  selectBtn.addEventListener("click", () => {
    addToCart(item, category);
    selectBtn.textContent = cart[item.id] ? `Added (${cart[item.id].qty})` : "Add";
    renderSummary();
  });

  const removeBtn = document.createElement("button");
  removeBtn.className = "remove-btn";
  removeBtn.textContent = "Remove";
  removeBtn.addEventListener("click", () => {
    removeFromCart(item.id);
    selectBtn.textContent = "Add";
    renderSummary();
  });

  controls.appendChild(selectBtn);
  controls.appendChild(removeBtn);

  wrapper.appendChild(thumb);
  wrapper.appendChild(meta);
  wrapper.appendChild(controls);

  return wrapper;
}

function renderList(listEl, items, category){
  listEl.innerHTML = "";
  for(const it of items){
    const card = createCard(it, category);
    listEl.appendChild(card);
  }
}

function renderAll(){
  renderList(foodsList, FOODS, "Food");
  renderList(proteinsList, PROTEINS, "Protein");
  renderList(drinksList, DRINKS, "Drink");
  renderSummary();
}

function renderSummary(){
  summaryList.innerHTML = "";
  const items = Object.values(cart);
  if(items.length === 0){
    const li = document.createElement("li");
    li.textContent = "No items selected yet.";
    summaryList.appendChild(li);
  } else {
    for(const it of items){
      const li = document.createElement("li");
      li.innerHTML = `
        <div>${it.qty} x ${it.name} <small class="muted">(${it.category})</small></div>
        <div style="display:flex;gap:8px;align-items:center;">
          <div>${displayCurrency((it.price * it.qty).toFixed(2))}</div>
          <button class="remove-btn small" data-id="${it.id}">Remove</button>
        </div>
      `;
      summaryList.appendChild(li);
    }
    summaryList.querySelectorAll(".remove-btn.small").forEach(btn => {
      btn.addEventListener("click", () => removeFromCart(btn.dataset.id));
    });
  }

  summaryTotalEl.textContent = displayCurrency(cartTotal());
  modalTotal.textContent = displayCurrency(cartTotal());
  document.getElementById("clearAll").style.display = items.length ? "inline-block" : "none";
}

// ---------------- MODAL / CHECKOUT ----------------
openCheckoutBtn.addEventListener("click", () => {
  if(Object.keys(cart).length === 0){
    alert("Your selection is empty. Please add items before checkout.");
    return;
  }
  checkoutModal.setAttribute("aria-hidden", "false");
});

modalBackdrop.addEventListener("click", closeModal);
closeModalBtn.addEventListener("click", closeModal);
editCartBtn.addEventListener("click", closeModal);

function closeModal(){
  checkoutModal.setAttribute("aria-hidden", "true");
}

clearAllBtn.addEventListener("click", () => {
  if(confirm("Clear all selections?")){
    clearCart();
  }
});

paidBtn.addEventListener("click", () => {
  const payer = payerNameInput.value.trim() || "No name";
  const note = noteInput.value.trim();
  const items = Object.values(cart);
  if(items.length === 0){
    alert("Cart empty.");
    return;
  }

  let foods = items.filter(i => i.category.toLowerCase() === "food");
  let proteins = items.filter(i => i.category.toLowerCase() === "protein");
  let drinks = items.filter(i => i.category.toLowerCase() === "drink");

  const lines = [];
  lines.push("Hi, I have made payment for my food order, kindly please confirm.");
  lines.push(`Name: ${payer}`);
  if(note) lines.push(`Note: ${note}`);
  lines.push("");
  if(foods.length){
    lines.push("Foods:");
    foods.forEach(f => lines.push(`${f.qty} x ${f.name} — ${displayCurrency((f.price * f.qty).toFixed(2))}`));
    lines.push("");
  }
  if(proteins.length){
    lines.push("Proteins:");
    proteins.forEach(f => lines.push(`${f.qty} x ${f.name} — ${displayCurrency((f.price * f.qty).toFixed(2))}`));
    lines.push("");
  }
  if(drinks.length){
    lines.push("Drinks:");
    drinks.forEach(f => lines.push(`${f.qty} x ${f.name} — ${displayCurrency((f.price * f.qty).toFixed(2))}`));
    lines.push("");
  }
  lines.push(`Total: ${displayCurrency(cartTotal())}`);
  lines.push(`Account: ${BANK_DETAILS.accountName} — ${BANK_DETAILS.bankName} — ${BANK_DETAILS.accountNumber}`);
  lines.push("Thanks.");

  const message = encodeURIComponent(lines.join("\n"));
  const waUrl = `https://wa.me/${OWNER_WHATSAPP}?text=${message}`;

  window.open(waUrl, "_blank");
  clearCart();
  closeModal();
});

// ---------------- Utility ----------------
renderAll();

orderNowButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    document.getElementById("menu").scrollIntoView({ behavior: "smooth" });
  });
});

// ---------------- HERO ROTATION (Option 2) ----------------
const heroDiv = document.querySelector(".hero-image");
const HERO_IMAGES = FOODS.map(f => f.img); // rotate food images
let heroIndex = 0;

function rotateHero() {
  heroDiv.style.backgroundImage = `url('${HERO_IMAGES[heroIndex]}')`;
  heroDiv.style.backgroundSize = "cover";
  heroDiv.style.backgroundPosition = "center";
  heroIndex = (heroIndex + 1) % HERO_IMAGES.length;
}

setInterval(rotateHero, 5000);
rotateHero();

// ---------------- Ripple effect ----------------
document.addEventListener("click", (e) => {
  const el = e.target;
  if(el.classList && el.classList.contains("ripple")){
    const r = document.createElement("span");
    r.style.position = "absolute";
    r.style.width = r.style.height = "80px";
    r.style.left = `${e.offsetX - 40}px`;
    r.style.top = `${e.offsetY - 40}px`;
    r.style.background = "rgba(255,255,255,0.18)";
    r.style.borderRadius = "50%";
    r.style.pointerEvents = "none";
    r.style.transform = "scale(0)";
    r.style.transition = "transform 400ms ease, opacity 600ms";
    el.style.position = "relative";
    el.appendChild(r);
    requestAnimationFrame(() => r.style.transform = "scale(1.6)");
    setTimeout(()=>{ r.style.opacity = "0"; }, 350);
    setTimeout(()=> r.remove(), 850);
  }
});