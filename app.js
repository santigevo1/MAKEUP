const formatARS = (amount) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(amount);

const cart = [];

const cartCountEl = document.getElementById("cart-count");
const cartItemsEl = document.getElementById("cart-items");
const cartTotalEl = document.getElementById("cart-total");
const cartDrawer = document.getElementById("cart-drawer");
const cartBackdrop = document.getElementById("cart-backdrop");
const openCartBtn = document.getElementById("open-cart");
const closeCartBtn = document.getElementById("close-cart");
const clearCartBtn = document.getElementById("clear-cart");
const ratingFeedbackEl = document.getElementById("rating-feedback");

function setDrawerState(isOpen) {
  cartDrawer.classList.toggle("is-open", isOpen);
  cartDrawer.setAttribute("aria-hidden", String(!isOpen));
  cartBackdrop.hidden = !isOpen;
}

function renderCart() {
  const totalUnits = cart.reduce((acc, item) => acc + item.qty, 0);
  const totalAmount = cart.reduce((acc, item) => acc + item.price * item.qty, 0);

  cartCountEl.textContent = String(totalUnits);
  cartTotalEl.textContent = formatARS(totalAmount);

  if (cart.length === 0) {
    cartItemsEl.innerHTML =
      '<p class="cart-empty">Todavía no agregaste productos. Elegí un tono y tocá "Agregar al carrito".</p>';
    return;
  }

  cartItemsEl.innerHTML = cart
    .map(
      (item, index) => `
      <div class="cart-item">
        <div>
          <strong>${item.name}</strong><br>
          <span>Tono: ${item.color} · ${item.qty} u.</span>
        </div>
        <div>
          <strong>${formatARS(item.price * item.qty)}</strong>
          <button type="button" class="cart-close" data-remove="${index}" aria-label="Quitar ${item.name}">✕</button>
        </div>
      </div>
    `
    )
    .join("");
}

document.querySelectorAll(".card").forEach((card) => {
  const buttons = card.querySelectorAll(".item-list-button");
  const colorLabel = card.querySelector(".selected-color-label");
  const addButton = card.querySelector(".cart-button");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => {
        b.classList.remove("is-selected");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("is-selected");
      btn.setAttribute("aria-pressed", "true");
      if (colorLabel) {
        colorLabel.textContent = btn.dataset.color;
      }
    });
  });

  addButton.addEventListener("click", () => {
    const name = card.dataset.name;
    const price = Number(card.dataset.price);
    const selectedBtn = card.querySelector(".item-list-button.is-selected");
    const color = selectedBtn ? selectedBtn.dataset.color : card.dataset.defaultColor;

    const existing = cart.find((item) => item.name === name && item.color === color);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ name, price, color, qty: 1 });
    }

    renderCart();
    setDrawerState(true);
  });
});

cartItemsEl.addEventListener("click", (event) => {
  const removeBtn = event.target.closest("[data-remove]");
  if (!removeBtn) return;
  const idx = Number(removeBtn.dataset.remove);
  cart.splice(idx, 1);
  renderCart();
});

document.querySelectorAll('input[name="rating"]').forEach((input) => {
  input.addEventListener("change", () => {
    const value = Number(input.value);
    const plural = value === 1 ? "estrella" : "estrellas";
    ratingFeedbackEl.textContent = `¡Gracias por calificarnos con ${value} ${plural}!`;
  });
});

openCartBtn.addEventListener("click", () => setDrawerState(true));
closeCartBtn.addEventListener("click", () => setDrawerState(false));
cartBackdrop.addEventListener("click", () => setDrawerState(false));
clearCartBtn.addEventListener("click", () => {
  cart.length = 0;
  renderCart();
});

renderCart();