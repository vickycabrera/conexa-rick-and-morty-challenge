import { expect, test } from "@playwright/test";

test.describe("Pagination", () => {
  test("moves to a different page of characters and back", async ({ page }) => {
    await page.goto("/");

    const character1Section = page.getByRole("region", { name: "Character #1" });

    await expect(character1Section.getByRole("button", { name: /Rick Sanchez/ })).toBeVisible();
    await expect(
      character1Section.getByText("Página 1 de 42").filter({ visible: true }),
    ).toBeVisible();

    await character1Section.getByRole("button", { name: "Siguiente →" }).click();

    await expect(
      character1Section.getByText("Página 2 de 42").filter({ visible: true }),
    ).toBeVisible();
    await expect(character1Section.getByRole("button", { name: /Aqua Morty/ })).toBeVisible();
    await expect(character1Section.getByRole("button", { name: /Rick Sanchez/ })).toHaveCount(0);

    await character1Section.getByRole("button", { name: "← Anterior" }).click();

    await expect(
      character1Section.getByText("Página 1 de 42").filter({ visible: true }),
    ).toBeVisible();
    await expect(character1Section.getByRole("button", { name: /Rick Sanchez/ })).toBeVisible();
  });

  test("keeps the selection chip visible after paginating away from the selected character's page", async ({
    page,
  }) => {
    await page.goto("/");

    const character1Section = page.getByRole("region", { name: "Character #1" });

    await character1Section.getByRole("button", { name: /Rick Sanchez/ }).click();
    await character1Section.getByRole("button", { name: "Siguiente →" }).click();

    await expect(
      character1Section.getByText("Página 2 de 42").filter({ visible: true }),
    ).toBeVisible();
    // Rick is no longer on this page, but the persistent chip should still name him.
    await expect(
      character1Section.getByText("Rick Sanchez").filter({ visible: true }),
    ).toBeVisible();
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
});
