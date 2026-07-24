import { expect, test } from "@playwright/test";

test.describe("Character selection and episode grouping", () => {
  test("gates the episode columns until both characters are selected, then shows them split correctly", async ({
    page,
  }) => {
    await page.goto("/");

    const character1Section = page.getByRole("region", { name: "Character #1" });
    const character2Section = page.getByRole("region", { name: "Character #2" });

    await expect(
      page.getByText("Seleccioná un personaje en Character #1 y en Character #2"),
    ).toBeVisible();
    await expect(page.getByRole("region", { name: "Episodios" })).toHaveCount(0);

    await character1Section.getByRole("button", { name: /Rick Sanchez/ }).click();

    await expect(
      page.getByText("Seleccioná un personaje en Character #1 y en Character #2"),
    ).toBeVisible();
    await expect(page.getByRole("region", { name: "Episodios" })).toHaveCount(0);

    await character2Section.getByRole("button", { name: /Abadango Cluster Princess/ }).click();

    const episodesPanel = page.getByRole("region", { name: "Episodios" });
    await expect(episodesPanel).toBeVisible();
    await expect(
      page.getByText("Seleccioná un personaje en Character #1 y en Character #2"),
    ).toHaveCount(0);

    await expect(episodesPanel.getByText("Character #1 - Only Episodes")).toBeVisible();
    await expect(episodesPanel.getByText("Character #1 & #2 - Shared Episodes")).toBeVisible();
    await expect(episodesPanel.getByText("Character #2 - Only Episodes")).toBeVisible();

    // Rick appears in 51 episodes, Abadango Cluster Princess in a single shared one:
    // exactly one shared episode, none exclusive to Character #2.
    await expect(episodesPanel.getByText("Rest and Ricklaxation")).toBeVisible();
    await expect(episodesPanel.getByText("Sin episodios")).toHaveCount(1);
  });

  test("filters the character list by name via the search input", async ({ page }) => {
    await page.goto("/");

    const character1Section = page.getByRole("region", { name: "Character #1" });

    await expect(character1Section.getByRole("button", { name: /Morty Smith/ })).toBeVisible();

    await character1Section
      .getByRole("searchbox", { name: "Buscar personaje en Character #1" })
      .fill("Rick Sanchez");

    await expect(character1Section.getByRole("button", { name: /Rick Sanchez/ })).toBeVisible();
    await expect(character1Section.getByRole("button", { name: /Morty Smith/ })).toHaveCount(0);
  });

  test("resets the episodes panel when one character is deselected", async ({ page }) => {
    await page.goto("/");

    const character1Section = page.getByRole("region", { name: "Character #1" });
    const character2Section = page.getByRole("region", { name: "Character #2" });

    // Select both characters
    await character1Section.getByRole("button", { name: /Rick Sanchez/ }).click();
    await character2Section.getByRole("button", { name: /Abadango Cluster Princess/ }).click();

    // Episodes should be visible
    const episodesPanel = page.getByRole("region", { name: "Episodios" });
    await expect(episodesPanel).toBeVisible();

    // Deselect character #1
    await character1Section.getByRole("button", { name: /deseleccionar rick sanchez/i }).click();

    // Episodes panel should reset back to "select both" message
    await expect(
      page.getByText("Seleccioná un personaje en Character #1 y en Character #2"),
    ).toBeVisible();
    await expect(episodesPanel).toHaveCount(0);
  });
});
