"use strict";

(() => {
  const UNIT_PRICE = 100;
  const VALID_SIZES = ["S", "M", "L", "XL"];
  const STORAGE_KEY = "null_variable_orders_v1";

  const form = document.querySelector("#product-form");
  if (!form) return;

  const sizeError = document.querySelector("#size-error");
  const qtyInput = document.querySelector("#quantity-input");
  const qtyError = document.querySelector("#qty-error");
  const bagCount = document.querySelector("#bag-count");
  const bagStatus = document.querySelector("#bag-status");
  const bagItems = document.querySelector("#bag-items");
  const bagTotalEl = document.querySelector("#bag-total");
  const clearBagBtn = document.querySelector("#clear-bag");

  const checkoutForm = document.querySelector("#checkout-form");
  const customerNameInput = document.querySelector("#customer-name");
  const customerEmailInput = document.querySelector("#customer-email");
  const checkoutError = document.querySelector("#checkout-error");
  const orderConfirmation = document.querySelector("#order-confirmation");
  const orderHistoryList = document.querySelector("#order-history-list");
  const clearHistoryBtn = document.querySelector("#clear-history");

  // Bag stores objects: { size: "M", qty: 2 }
  let bag = [];

  const formatMoney = (amount) => `$${amount.toLocaleString("en-US")} USD`;

  const getTotalItems = () => bag.reduce((sum, entry) => sum + entry.qty, 0);
  const getTotalPrice = () => getTotalItems() * UNIT_PRICE;

  const loadOrders = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = JSON.parse(raw || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const saveOrders = (orders) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors in restricted browsers
    }
  };

  const renderOrderHistory = () => {
    if (!orderHistoryList) return;
    const orders = loadOrders();
    orderHistoryList.replaceChildren();

    if (clearHistoryBtn) {
      clearHistoryBtn.disabled = orders.length === 0;
    }

    if (orders.length === 0) {
      const empty = document.createElement("li");
      empty.textContent = "No saved demo orders in this browser yet.";
      orderHistoryList.append(empty);
      return;
    }

    orders.forEach((order) => {
      const li = document.createElement("li");
      li.style.padding = "0.65rem 0";
      li.style.borderBottom = "1px solid var(--color-line, #ddd)";
      li.innerHTML = `<strong>Ref: ${order.reference}</strong> &middot; Total: <strong>${order.total}</strong> &middot; ${order.summary} <br><span style="font-size:0.8rem; opacity:0.75;">${order.version} &middot; ${order.customer} &middot; ${order.date}</span>`;
      orderHistoryList.append(li);
    });
  };

  const renderBag = () => {
    const totalItems = getTotalItems();
    const totalPrice = getTotalPrice();

    if (bagCount) bagCount.textContent = String(totalItems);
    if (bagTotalEl) bagTotalEl.textContent = formatMoney(totalPrice);
    if (clearBagBtn) clearBagBtn.disabled = totalItems === 0;

    bagItems.replaceChildren();
    bag.forEach((entry) => {
      const li = document.createElement("li");
      const lineTotal = formatMoney(entry.qty * UNIT_PRICE);
      li.textContent = `The Syntax Hoodie T-shirt · Size ${entry.size} · Qty ${entry.qty} (${lineTotal})`;
      bagItems.append(li);
    });
  };

  // Add to bag validation & handler
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let hasError = false;

    const selected = form.querySelector('input[name="size"]:checked');
    if (!selected || !VALID_SIZES.includes(selected.value)) {
      if (sizeError) sizeError.hidden = false;
      form.querySelectorAll('input[name="size"]').forEach((input) => {
        input.setAttribute("aria-invalid", "true");
      });
      hasError = true;
    } else if (sizeError) {
      sizeError.hidden = true;
    }

    const rawQty = qtyInput ? Number(qtyInput.value) : 1;
    if (!Number.isInteger(rawQty) || rawQty < 1 || rawQty > 10) {
      if (qtyError) qtyError.hidden = false;
      if (qtyInput) qtyInput.setAttribute("aria-invalid", "true");
      hasError = true;
    } else {
      if (qtyError) qtyError.hidden = true;
      if (qtyInput) qtyInput.removeAttribute("aria-invalid");
    }

    if (hasError) return;

    const existing = bag.find((item) => item.size === selected.value);
    if (existing) {
      existing.qty += rawQty;
    } else {
      bag.push({ size: selected.value, qty: rawQty });
    }

    renderBag();
    const totalItems = getTotalItems();
    const itemWord = totalItems === 1 ? "item" : "items";
    bagStatus.textContent = `Added ${rawQty} × Size ${selected.value}. Bag total: ${formatMoney(getTotalPrice())} (${totalItems} ${itemWord}).`;
  });

  form.addEventListener("change", () => {
    if (sizeError) sizeError.hidden = true;
    form.querySelectorAll('input[name="size"]').forEach((input) => {
      input.removeAttribute("aria-invalid");
    });
  });

  if (qtyInput) {
    qtyInput.addEventListener("input", () => {
      if (qtyError) qtyError.hidden = true;
      qtyInput.removeAttribute("aria-invalid");
    });
  }

  if (clearBagBtn) {
    clearBagBtn.addEventListener("click", () => {
      bag = [];
      renderBag();
      bagStatus.textContent =
        "Your demo bag is empty. Choose a size and quantity to try it again.";
    });
  }

  // Demo checkout validation & localStorage save
  if (checkoutForm) {
    checkoutForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = customerNameInput ? customerNameInput.value.trim() : "";
      const email = customerEmailInput ? customerEmailInput.value.trim() : "";
      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (bag.length === 0) {
        checkoutError.textContent =
          "Add at least one shirt to your bag before placing a demo order.";
        checkoutError.hidden = false;
        return;
      }

      if (!name || !emailValid) {
        checkoutError.textContent =
          "Enter a demo name and a valid fake email address (e.g., alex@example.com).";
        checkoutError.hidden = false;
        return;
      }

      checkoutError.hidden = true;

      const reference = `NV-${Math.floor(100000 + Math.random() * 900000)}`;
      const total = formatMoney(getTotalPrice());
      const summary = bag.map((item) => `${item.qty}× ${item.size}`).join(", ");
      const version = document.body.dataset.storeVersion || "Version A";

      const newOrder = {
        reference,
        total,
        summary,
        customer: `${name} (${email})`,
        version,
        date: new Date().toLocaleString(),
      };

      const orders = loadOrders();
      orders.unshift(newOrder);
      saveOrders(orders);

      if (orderConfirmation) {
        orderConfirmation.hidden = false;
        orderConfirmation.innerHTML = `<strong>Demo Order Confirmed!</strong> Reference: <code>${reference}</code> · Total: <strong>${total}</strong> (${summary}). Reload this page to confirm it stays in Order History.`;
      }

      bag = [];
      renderBag();
      bagStatus.textContent = "Order placed! Your bag is now empty.";
      checkoutForm.reset();
      renderOrderHistory();
    });
  }

  if (clearHistoryBtn) {
    clearHistoryBtn.addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEY);
      renderOrderHistory();
      if (orderConfirmation) orderConfirmation.hidden = true;
    });
  }

  renderBag();
  renderOrderHistory();
})();
