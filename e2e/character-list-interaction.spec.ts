import { expect, test } from "@playwright/test";

test.describe("Pagination", () => {
  test("moves to a different page of characters and back", async ({ page }) => {
    await page.goto("/");

    const character1Section = page.getByRole("region", { name: "Character #1" });

    const pagination = character1Section.getByRole("navigation", { name: /Paginación/ });

    await expect(character1Section.getByRole("button", { name: /Rick Sanchez/ })).toBeVisible();
    await expect(pagination.getByText("Página 1 de 42")).toBeVisible();

    await character1Section.getByRole("button", { name: "Siguiente →" }).click();

    await expect(pagination.getByText("Página 2 de 42")).toBeVisible();
    await expect(character1Section.getByRole("button", { name: /Aqua Morty/ })).toBeVisible();
    await expect(character1Section.getByRole("button", { name: /Rick Sanchez/ })).toHaveCount(0);

    await character1Section.getByRole("button", { name: "← Anterior" }).click();

    await expect(pagination.getByText("Página 1 de 42")).toBeVisible();
    await expect(character1Section.getByRole("button", { name: /Rick Sanchez/ })).toBeVisible();
  });

  test("keeps the selection chip visible after paginating away from the selected character's page", async ({
    page,
  }) => {
    await page.goto("/");

    const character1Section = page.getByRole("region", { name: "Character #1" });
    const pagination = character1Section.getByRole("navigation", { name: /Paginación/ });

    await character1Section.getByRole("button", { name: /Rick Sanchez/ }).click();
    await character1Section.getByRole("button", { name: "Siguiente →" }).click();

    await expect(pagination.getByText("Página 2 de 42")).toBeVisible();
    // Rick is no longer on this page, but the persistent chip should still name him.
    await expect(
      character1Section.getByText("Rick Sanchez").filter({ visible: true }),
    ).toBeVisible();
  });

  test("deselects a character when clicking the clear button on the chip", async ({ page }) => {
    await page.goto("/");

    const character1Section = page.getByRole("region", { name: "Character #1" });
    // The mobile <details> block renders the same "Deseleccionar" button with
    // the same accessible name as the desktop chip - it's just CSS-hidden at
    // this (desktop) viewport, so scope to the visible one to avoid a
    // strict-mode violation from matching both.
    const clearButton = character1Section
      .getByRole("button", { name: /deseleccionar rick sanchez/i })
      .filter({ visible: true });

    // Select Rick
    await character1Section.getByRole("button", { name: /Rick Sanchez/ }).click();
    await expect(clearButton).toBeVisible();

    // Deselect via the chip's clear button
    await clearButton.click();

    // Chip's clear button should be gone
    await expect(
      character1Section.getByRole("button", { name: /deseleccionar rick sanchez/i }),
    ).toHaveCount(0);
  });
});

test.describe("Mobile accordion", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("collapses a section once a character is picked, and reopens to change the pick", async ({
    page,
  }) => {
    await page.goto("/");

    const character1Details = page.locator("details").filter({ hasText: "Character #1" });

    await expect(character1Details).toHaveAttribute("open", "");
    await expect(character1Details.getByRole("button", { name: /Rick Sanchez/ })).toBeVisible();

    await character1Details.getByRole("button", { name: /Rick Sanchez/ }).click();

    await expect(character1Details).not.toHaveAttribute("open", "");
    await expect(character1Details.getByText("Character #1")).toContainText("Rick Sanchez");

    await character1Details.locator("summary").click();

    await expect(character1Details).toHaveAttribute("open", "");
    await expect(character1Details.getByRole("button", { name: /Morty Smith/ })).toBeVisible();
  });

  test("deselects a character via the clear button in the summary", async ({ page }) => {
    await page.goto("/");

    const character1Details = page.locator("details").filter({ hasText: "Character #1" });

    // Select Rick
    await character1Details.getByRole("button", { name: /Rick Sanchez/ }).click();
    await expect(character1Details).not.toHaveAttribute("open", "");
    await expect(character1Details.getByText("Character #1")).toContainText("Rick Sanchez");

    // Deselect via the summary's clear button
    await character1Details
      .getByRole("button", { name: /deseleccionar rick sanchez/i })
      .click();

    // Chip name should be gone from summary
    await expect(character1Details.getByText("Character #1")).not.toContainText("Rick Sanchez");

    // Details should reopen since no character is selected
    await expect(character1Details).toHaveAttribute("open", "");
  });
});
