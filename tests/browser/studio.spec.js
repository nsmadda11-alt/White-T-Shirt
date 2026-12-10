import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("negative: choosing no size explains the problem and keeps the bag empty", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Add to demo bag", exact: true })
    .click();
  await expect(page.locator("#size-error")).toBeVisible();
  await expect(page.locator("#size-error")).not.toBeEmpty();
  await expect(page.locator("#bag-count")).toHaveText("0");
});

test("positive: a shopper can choose sizes, add items, and empty the demo bag", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator('input[name="size"][value="M"]').check();
  await page
    .getByRole("button", { name: "Add to demo bag", exact: true })
    .click();
  await expect(page.locator("#bag-count")).toHaveText("1");
  await expect(page.locator("#bag-status")).toContainText("M");
  await expect(page.locator("#bag-items")).toContainText(
    "No rules. Just a blank canvas.",
  );
  await page.locator('input[name="size"][value="L"]').check();
  await page
    .getByRole("button", { name: "Add to demo bag", exact: true })
    .click();
  await expect(page.locator("#bag-count")).toHaveText("2");
  await page
    .getByRole("button", { name: "Empty demo bag", exact: true })
    .click();
  await expect(page.locator("#bag-count")).toHaveText("0");
  await page.reload();
  await expect(page.locator("#bag-count")).toHaveText("0");
});

test("all storefront versions share the grounded product copy and demo disclaimer", async ({
  page,
}) => {
  for (const route of ["/", "/version-b.html", "/store-b.html"]) {
    await page.goto(route);
    await expect(page.locator("#product-title")).toHaveText(
      "No rules. Just a blank canvas.",
    );
    await expect(page.locator(".product-intro")).toHaveText(
      "For independent creatives and makers who want a plain white tee to turn into their own design.",
    );
    await expect(page.locator(".design-choice-label")).toHaveText(
      "My design choice",
    );
    await expect(page.locator(".design-choice-note")).toContainText(
      "I wanted to be unique and make my website feel more fictional and fantasy-like, with comical colors.",
    );
    await expect(page.locator(".product-description")).toHaveText(
      "Just a plain white T-shirt for this classroom demo. We have not provided material, measurement, or fit details.",
    );
    await expect(page.locator(".micro-label")).toHaveText(
      "Fictional demo price",
    );
  }
});

test("Version B puts the fit information first and keeps the shared product data", async ({
  page,
}) => {
  await page.goto("/");
  const productName = await page.locator("#product-title").innerText();
  const price = await page.locator(".price").innerText();
  const sizes = await page
    .locator('input[name="size"]')
    .evaluateAll((inputs) => inputs.map((input) => input.value));

  await page.goto("/version-b.html");
  await expect(page.locator(".fit-first-panel")).toBeVisible();
  await expect(page.locator(".fit-first-panel")).toContainText(
    "no garment measurements or fit guidance",
  );
  await expect(page.locator("#product-title")).toHaveText(productName);
  await expect(page.locator(".price")).toHaveText(price);
  await expect(page.locator("[data-product-sizes]")).toHaveText(
    sizes.join(", "),
  );
  expect(
    await page
      .locator('input[name="size"]')
      .evaluateAll((inputs) => inputs.map((input) => input.value)),
  ).toEqual(sizes);
  await expect(page.locator("#bag-count")).toHaveText("0");
});

test("Version A explains the offer, controls, checkout, and saved history", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");

  await expect(page.locator(".shirt-image")).toHaveAttribute(
    "alt",
    "Plain white, unbranded short-sleeved T-shirt",
  );
  await expect(page.locator(".offer-clarity")).toContainText(
    "One plain white T-shirt",
  );
  await expect(page.locator(".demo-flow-steps > li")).toHaveCount(4);
  await expect(page.locator(".demo-flow-steps")).toContainText(
    "Choose size + quantity",
  );
  await expect(page.locator(".demo-flow-steps")).toContainText(
    "Use fake information",
  );
  await expect(page.locator(".demo-flow-steps")).toContainText(
    "Find your saved order",
  );
  await expect(
    page.getByLabel("Quantity to add (1–10)", { exact: true }),
  ).toBeVisible();
  await expect(page.locator("#checkout-help")).toContainText(
    "No payment or shipment is placed",
  );
  await expect(page.locator("#history-help")).toContainText(
    "Reload this browser",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();
});

test("invalid size, quantity, and checkout details do not create an order", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("#quantity-input").fill("0");
  await page
    .getByRole("button", { name: "Add to demo bag", exact: true })
    .click();
  await expect(page.locator("#size-error")).toBeVisible();
  await expect(page.locator("#qty-error")).toBeVisible();
  await expect(page.locator("#bag-count")).toHaveText("0");

  await page.locator('input[name="size"][value="M"]').check();
  await page.locator("#quantity-input").fill("1");
  await page
    .getByRole("button", { name: "Add to demo bag", exact: true })
    .click();
  await page.locator("#customer-name").fill("Demo Visitor");
  await page.locator("#customer-email").fill("not-an-email");
  await page
    .getByRole("button", { name: "Complete Demo Purchase", exact: true })
    .click();
  await expect(page.locator("#checkout-error")).toBeVisible();
  await expect(page.locator("#order-confirmation")).toBeHidden();
  expect(
    await page.evaluate(() => localStorage.getItem("null_variable_orders_v1")),
  ).toBeNull();
});

test("demo orders keep unique totals in shared history across reloads and versions", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.removeItem("null_variable_orders_v1"));
  await page.locator('input[name="size"][value="M"]').check();
  await page.locator("#quantity-input").fill("2");
  await page
    .getByRole("button", { name: "Add to demo bag", exact: true })
    .click();
  await expect(page.locator("#bag-total")).toHaveText("$200 USD");
  await page.locator("#customer-name").fill("Demo Visitor A");
  await page.locator("#customer-email").fill("visitor-a@example.com");
  await page
    .getByRole("button", { name: "Complete Demo Purchase", exact: true })
    .click();

  const referenceA = await page.locator("#order-confirmation code").innerText();
  await expect(page.locator("#order-confirmation")).toContainText("$200 USD");
  await expect(page.locator("#order-history-list")).toContainText(
    "Version A (Editorial)",
  );
  await page.reload();
  await expect(page.locator("#order-history-list")).toContainText(referenceA);
  await expect(page.locator("#order-history-list")).toContainText("$200 USD");

  await page.goto("/version-b.html");
  await expect(page.locator("#order-history-list")).toContainText(referenceA);
  await expect(page.locator("#order-history-list")).toContainText("$200 USD");
  await page.locator('input[name="size"][value="S"]').check();
  await page.locator("#quantity-input").fill("1");
  await page
    .getByRole("button", { name: "Add to demo bag", exact: true })
    .click();
  await expect(page.locator("#bag-total")).toHaveText("$100 USD");
  await page.locator("#customer-name").fill("Demo Visitor B");
  await page.locator("#customer-email").fill("visitor-b@example.com");
  await page
    .getByRole("button", { name: "Complete Demo Purchase", exact: true })
    .click();

  const referenceB = await page.locator("#order-confirmation code").innerText();
  expect(referenceB).not.toBe(referenceA);
  await expect(page.locator("#order-confirmation")).toContainText("$100 USD");
  await expect(page.locator("#order-history-list")).toContainText(
    "Version B (Fit First)",
  );
  await expect(page.locator("#order-history-list")).toContainText(referenceA);

  await page.reload();
  await expect(page.locator("#order-history-list")).toContainText(referenceB);
  await expect(page.locator("#order-history-list")).toContainText("$100 USD");
  await page.goto("/");
  await expect(page.locator("#order-history-list")).toContainText(referenceA);
  await expect(page.locator("#order-history-list")).toContainText(referenceB);
  await expect(page.locator("#order-history-list")).toContainText("$200 USD");
  await expect(page.locator("#order-history-list")).toContainText("$100 USD");
});

test("keyboard: the skip link reaches main and the size controls work without a mouse", async ({
  page,
}) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: /skip/i });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  // Focus a native radio, then use its real keyboard behavior and the next control.
  await page.locator('input[name="size"][value="S"]').focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator('input[name="size"][value="M"]')).toBeChecked();
  await page.keyboard.press("Tab");
  await expect(page.locator("#quantity-input")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "Add to demo bag", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#bag-count")).toHaveText("1");
});

for (const route of [
  "/",
  "/version-b.html",
  "/store-b.html",
  "/build-ab.html",
  "/styleguide.html",
  "/studio.html",
]) {
  test(`page integrity and automated accessibility: ${route}`, async ({
    page,
  }) => {
    const failures = [];
    page.on("pageerror", (error) => failures.push(error.message));
    page.on("response", (response) => {
      if (
        response.url().startsWith("http://127.0.0.1:5174") &&
        response.status() >= 400
      ) {
        failures.push(`${response.status()} ${response.url()}`);
      }
    });
    await page.goto(route);
    await expect(page.getByRole("main")).toBeVisible();
    const brokenImages = await page
      .locator("img")
      .evaluateAll((images) =>
        images
          .filter((image) => !image.complete || image.naturalWidth === 0)
          .map((image) => image.src),
      );
    expect(brokenImages).toEqual([]);
    const links = await page
      .locator("a[href]")
      .evaluateAll((anchors) =>
        anchors.map((anchor) => anchor.getAttribute("href")),
      );
    for (const href of links) {
      if (href.startsWith("#")) {
        expect(
          await page.locator(`[id="${href.slice(1)}"]`).count(),
          href,
        ).toBeGreaterThan(0);
      } else if (!/^(https?:|mailto:)/.test(href)) {
        const response = await page.request.get(new URL(href, page.url()).href);
        expect(response.ok(), href).toBeTruthy();
      }
    }
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(results.violations).toEqual([]);
    expect(failures).toEqual([]);
  });

  test(`narrow screen: readable page without horizontal overflow ${route}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(route);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBeTruthy();
    await expect(page.getByRole("main")).toBeVisible();
  });
}
