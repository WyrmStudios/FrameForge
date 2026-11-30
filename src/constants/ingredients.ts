import type { IngredientState } from "../types/mastery";

/** The inventory cache's key for the credit balance. */
export const CREDITS_PATH = "/_currency/Credits";

export const FORMA_PATH = "/Lotus/Types/Items/MiscItems/Forma";

/** The catalogue's shared art for a blueprint that has none of its own. */
export const BLUEPRINT_ART = "blueprint.png";

export const INGREDIENT_STATE_LABELS: Record<IngredientState, string> = {
  owned: "Owned",
  partial: "Partial",
  missing: "Missing",
  buildable: "Buildable",
  blocked: "Blocked by a missing ingredient",
  blueprint_missing: "Blueprint missing",
  master_first: "Master first",
  building: "Building in the Foundry",
};

/** The tooltip leaves these out, because the count already says it. */
export const STOCK_STATES: ReadonlySet<IngredientState> = new Set(["owned", "partial", "missing"]);

export const INGREDIENT_STATE_MARKS: Partial<Record<IngredientState, string>> = {
  master_first: "★",
  building: "◷",
};

// Mirrors Foundry's own component colours (FY_COMP_NAME in Foundry.tsx): gold for
// "the part itself is in hand", light blue for "its blueprint is in hand". Before
// this, owned was green and blocked was accent-blue — the opposite of Foundry's
// blueprint-blue meaning "good, in progress" — which read as inverted next to
// Foundry's own ingredient rows.
const INGREDIENT_RINGS: Record<IngredientState, string> = {
  owned: "[--ring:var(--color-ducat)]",
  partial: "[--ring:var(--color-warning)]",
  missing: "[--ring:var(--color-danger)]",
  buildable: "[--ring:var(--color-blueprint)]",
  blocked: "[--ring:var(--color-blueprint)]",
  blueprint_missing: "[--ring:var(--color-danger)]",
  master_first: "[--ring:var(--color-ducat)]",
  building: "[--ring:var(--color-blueprint)]",
};
/** Sets `--ring`, the colour an ingredient's disc and its recipe state label draw in. */
export const ingredientRing = (state: IngredientState) => INGREDIENT_RINGS[state];
