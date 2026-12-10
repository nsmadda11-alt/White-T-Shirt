"use strict";

(() => {
  const STORAGE_KEY = "null_variable_orders_v1";
  const VALID_SIZE_PATTERN = /^[A-Z0-9]{1,4}$/;

  const form = document.querySelector("#product-form");
  if (!form) return;

  const sizeError = document.querySelector("#size-error");
  const sizeOptions = document.querySelector("[data-size-options]");
  const quantityInput = document.querySelector("#quantity-input");
  const quantityError = document.querySelector("#qty-error");
  const bagCount = document.querySelector("#bag-count");
  const bagStatus = document.querySelector("#bag-status");
  const bagItems = document.querySelector("#bag-items");
  const bagTotal = document.querySelector("#bag-total");
  const clearBagButton = document.querySelector("#clear-bag");

  const checkoutForm = document.querySelector("#checkout-form");
  const customerNameInput = document.querySelector("#customer-name");
  const customerEmailInput = document.querySelector("#customer-email");
  const checkoutError = document.querySelector("#checkout-error");
  const orderConfirmation = document.querySelector("#order-confirmation");
  const historyError = document.querySelector("#history-error");
  const orderHistoryList = document.querySelector("#order-history-list");
  const clearHistoryButton = document.querySelector("#clear-history");
  const storeError = document.querySelector("#store-error");

  let product;
  let moneyFormatter;
  let bag = [];

  const formatMoney = (cents) =>
    `${moneyFormatter.format(cents / 100)} ${product.currency}`;

  const getItemCount = () =>
    bag.reduce((total, entry) => total + entry.quantity, 0);

  const getTotalCents = () =>
    bag.reduce(
      (total, entry) => total + entry.quantity * product.priceCents,
      0,
    );

  const isSavedOrder = (order) =>
    order &&
    typeof order === "object" &&
    typeof order.reference === "string" &&
    typeof order.total === "string" &&
    typeof order.summary === "string" &&
    typeof order.customer === "string" &&
    typeof order.version === "string" &&
    typeof order.date === "string";

  const loadOrders = () => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return [];

    let orders;
    try {
      orders = JSON.parse(raw);
    } catch (error) {
      throw new Error("Saved order history is not valid JSON.", {
        cause: error,
      });
    }

    if (!Array.isArray(orders) || !orders.every(isSavedOrder)) {
      throw new Error("Saved order history has an unexpected format.");
    }
    return orders;
  };

  const renderHistoryError = (error) => {
    console.error("Could not access saved demo order history:", error);
    historyError.textContent =
      "Saved order history could not be read or changed in this browser.";
    historyError.hidden = false;
  };

  const renderOrderHistory = () => {
    orderHistoryList.replaceChildren();

    let orders;
    try {
      orders = loadOrders();
    } catch (error) {
      renderHistoryError(error);
      clearHistoryButton.disabled = false;
      return;
    }

    historyError.hidden = true;
    clearHistoryButton.disabled = orders.length === 0;

    if (orders.length === 0) {
      const empty = document.createElement("li");
      empty.textContent = "No saved demo orders in this browser yet.";
      orderHistoryList.append(empty);
      return;
    }

    orders.forEach((order) => {
      const item = document.createElement("li");
      const details = document.createElement("span");
      const metadata = document.createElement("span");

      item.className = "history-entry";
      metadata.className = "history-entry-meta";
      details.textContent = `Ref: ${order.reference} · Total: ${order.total} · ${order.summary}`;
      metadata.textContent = `${order.version} · ${order.customer} · ${order.date}`;
      item.append(details, metadata);
      orderHistoryList.append(item);
    });
  };

  const renderBag = () => {
    const itemCount = getItemCount();
    if (bagCount) bagCount.textContent = String(itemCount);
    if (bagTotal) bagTotal.textContent = formatMoney(getTotalCents());
    if (clearBagButton) clearBagButton.disabled = itemCount === 0;

    bagItems.replaceChildren();
    bag.forEach((entry) => {
      const item = document.createElement("li");
      const lineTotal = formatMoney(entry.quantity * product.priceCents);
      item.textContent = `${product.name} · Size ${entry.size} · Qty ${entry.quantity} (${lineTotal})`;
      bagItems.append(item);
    });
  };

  const markInvalid = (input, invalid) => {
    if (!input) return;
    if (invalid) {
      input.setAttribute("aria-invalid", "true");
    } else {
      input.removeAttribute("aria-invalid");
    }
  };

  const renderSizeOptions = () => {
    sizeOptions.replaceChildren();
    product.sizes.forEach((size) => {
      const label = document.createElement("label");
      const input = document.createElement("input");
      const text = document.createElement("span");

      label.className = "size-option";
      input.type = "radio";
      input.name = "size";
      input.value = size;
      input.required = true;
      text.textContent = size;
      label.append(input, text);
      sizeOptions.append(label);
    });

    document.querySelector("#size-help").textContent =
      `Demo sizes: ${product.sizes.join(", ")}.`;
  };

  const renderProductData = () => {
    document.querySelectorAll("[data-product-name]").forEach((element) => {
      element.textContent = product.name;
    });
    document.querySelectorAll("[data-product-intro]").forEach((element) => {
      element.textContent = product.intro;
    });
    document
      .querySelectorAll("[data-product-description]")
      .forEach((element) => {
        element.textContent = product.description;
      });
    document.querySelectorAll("[data-product-price]").forEach((element) => {
      element.textContent = moneyFormatter.format(product.priceCents / 100);
    });
    document.querySelectorAll("[data-product-currency]").forEach((element) => {
      element.textContent = product.currency;
    });
    document.querySelectorAll("[data-product-sizes]").forEach((element) => {
      element.textContent = product.sizes.join(", ");
    });
    document.querySelectorAll("[data-product-image]").forEach((image) => {
      image.src = product.image;
      image.alt = product.imageAlt;
    });

    quantityInput.max = String(product.quantityLimit);
    document.querySelector("label[for='quantity-input']").textContent =
      `Quantity to add (1–${product.quantityLimit})`;
    document.querySelector("#quantity-help").textContent =
      `Choose a whole number from 1 to ${product.quantityLimit}. The bag total updates after you add it.`;
    quantityError.textContent = `Enter a whole quantity between 1 and ${product.quantityLimit}.`;
    renderSizeOptions();
  };

  const validateProduct = (candidate) =>
    candidate &&
    typeof candidate.name === "string" &&
    typeof candidate.intro === "string" &&
    typeof candidate.description === "string" &&
    Number.isSafeInteger(candidate.priceCents) &&
    candidate.priceCents >= 0 &&
    typeof candidate.currency === "string" &&
    /^[A-Z]{3}$/.test(candidate.currency) &&
    Array.isArray(candidate.sizes) &&
    candidate.sizes.length > 0 &&
    candidate.sizes.every(
      (size) => typeof size === "string" && VALID_SIZE_PATTERN.test(size),
    ) &&
    new Set(candidate.sizes).size === candidate.sizes.length &&
    Number.isSafeInteger(candidate.quantityLimit) &&
    candidate.quantityLimit >= 1 &&
    candidate.quantityLimit <= 100 &&
    typeof candidate.image === "string" &&
    typeof candidate.imageAlt === "string";

  const createUniqueReference = (orders) => {
    let reference;
    do {
      reference = `NV-${Date.now().toString(36).toUpperCase()}-${crypto
        .randomUUID()
        .slice(0, 8)
        .toUpperCase()}`;
    } while (orders.some((order) => order.reference === reference));
    return reference;
  };

  const showConfirmation = (order) => {
    const heading = document.createElement("strong");
    const reference = document.createElement("code");
    heading.textContent = "Demo order confirmed!";
    reference.textContent = order.reference;
    orderConfirmation.replaceChildren(
      heading,
      document.createTextNode(" Reference: "),
      reference,
      document.createTextNode(` · Total: ${order.total} (${order.summary}).`),
    );
    orderConfirmation.hidden = false;
  };

  const bindEvents = () => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const selectedSize = form.querySelector('input[name="size"]:checked');
      const quantity = Number(quantityInput.value);
      const validSize =
        selectedSize && product.sizes.includes(selectedSize.value);
      const validQuantity =
        Number.isInteger(quantity) &&
        quantity >= 1 &&
        quantity <= product.quantityLimit;

      sizeError.hidden = Boolean(validSize);
      form.querySelectorAll('input[name="size"]').forEach((input) => {
        markInvalid(input, !validSize);
      });
      quantityError.hidden = validQuantity;
      markInvalid(quantityInput, !validQuantity);

      if (!validSize || !validQuantity) return;

      const existing = bag.find((entry) => entry.size === selectedSize.value);
      if (existing) {
        existing.quantity += quantity;
      } else {
        bag.push({ size: selectedSize.value, quantity });
      }

      renderBag();
      const count = getItemCount();
      bagStatus.textContent = `Added ${quantity} × Size ${selectedSize.value}. Bag total: ${formatMoney(getTotalCents())} (${count} ${count === 1 ? "item" : "items"}).`;
    });

    form.addEventListener("change", (event) => {
      if (event.target.matches('input[name="size"]')) {
        sizeError.hidden = true;
        form.querySelectorAll('input[name="size"]').forEach((input) => {
          markInvalid(input, false);
        });
      }
    });

    quantityInput.addEventListener("input", () => {
      quantityError.hidden = true;
      markInvalid(quantityInput, false);
    });

    clearBagButton.addEventListener("click", () => {
      bag = [];
      renderBag();
      bagStatus.textContent =
        "Your demo bag is empty. Choose a size and quantity to try it again.";
    });

    checkoutForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = customerNameInput.value.trim();
      const email = customerEmailInput.value.trim();
      const emailIsValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      markInvalid(customerNameInput, !name);
      markInvalid(customerEmailInput, !emailIsValid);

      if (bag.length === 0) {
        checkoutError.textContent =
          "Add at least one shirt to your bag before placing a demo order.";
        checkoutError.hidden = false;
        return;
      }
      if (!name || !emailIsValid) {
        checkoutError.textContent =
          "Enter a demo name and a valid fake email address, such as alex@example.com.";
        checkoutError.hidden = false;
        return;
      }

      const summary = bag
        .map((entry) => `${entry.quantity}× ${entry.size}`)
        .join(", ");
      const orders = (() => {
        try {
          return loadOrders();
        } catch (error) {
          renderHistoryError(error);
          return null;
        }
      })();
      if (!orders) {
        checkoutError.textContent =
          "The saved order history could not be read. Your bag is unchanged.";
        checkoutError.hidden = false;
        return;
      }

      const totalCents = getTotalCents();
      const order = {
        reference: createUniqueReference(orders),
        total: formatMoney(totalCents),
        totalCents,
        summary,
        customer: `${name} (${email})`,
        version: document.body.dataset.storeVersion || "Unlabeled version",
        date: new Date().toLocaleString(),
      };

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify([order, ...orders]));
      } catch (error) {
        console.error("Could not save the demo order:", error);
        checkoutError.textContent =
          "This browser could not save the demo order. Your bag is unchanged; check browser storage and try again.";
        checkoutError.hidden = false;
        return;
      }

      checkoutError.hidden = true;
      showConfirmation(order);
      bag = [];
      renderBag();
      bagStatus.textContent = "Demo order saved. Your bag is now empty.";
      checkoutForm.reset();
      markInvalid(customerNameInput, false);
      markInvalid(customerEmailInput, false);
      renderOrderHistory();
    });

    customerNameInput.addEventListener("input", () => {
      markInvalid(customerNameInput, false);
    });
    customerEmailInput.addEventListener("input", () => {
      markInvalid(customerEmailInput, false);
    });

    clearHistoryButton.addEventListener("click", () => {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (error) {
        renderHistoryError(error);
        return;
      }
      orderConfirmation.hidden = true;
      renderOrderHistory();
    });
  };

  const initializeStore = async () => {
    const response = await fetch("brand.json");
    if (!response.ok) {
      throw new Error(
        `Could not load shared product data (${response.status}).`,
      );
    }
    const configuration = await response.json();
    if (!validateProduct(configuration.product)) {
      throw new Error("Shared product data is missing or invalid.");
    }

    product = configuration.product;
    moneyFormatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: product.currency,
      maximumFractionDigits: 2,
      minimumFractionDigits: 0,
    });
    renderProductData();
    bindEvents();
    renderBag();
    renderOrderHistory();
  };

  initializeStore().catch((error) => {
    console.error("Could not initialize the demo store:", error);
    storeError.textContent =
      "Store product data could not be loaded. Refresh this page and try again.";
    storeError.hidden = false;
  });
})();
