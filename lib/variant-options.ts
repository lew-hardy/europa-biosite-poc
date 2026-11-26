import type { Site, Variant } from './catalog.ts';

export type SelectedOptions = Record<string, string>;
export type OptionGroup = { name: string; values: string[] };

// Pack size is common to all mock records; additional dimensions are
// data-driven (for example Conjugation or Format), not hard-coded in the PDP.
export function optionsForVariant(variant: Variant): SelectedOptions {
  return { 'Pack size': variant.size, ...(variant.options ?? {}) };
}

export function optionGroups(variants: Variant[]): OptionGroup[] {
  const groups = new Map<string, Set<string>>();
  for (const variant of variants) {
    for (const [name, value] of Object.entries(optionsForVariant(variant))) {
      if (!groups.has(name)) groups.set(name, new Set<string>());
      groups.get(name)!.add(value);
    }
  }
  return [...groups].map(([name, values]) => ({ name, values: [...values] }));
}

export function selectedVariant(
  variants: Variant[],
  selected: SelectedOptions,
): Variant | undefined {
  return variants.find((variant) =>
    Object.entries(selected).every(([name, value]) => optionsForVariant(variant)[name] === value));
}

export function initialOptions(variants: Variant[], site: Site): SelectedOptions {
  const firstAvailable = variants.find((variant) => (variant.offers[site]?.stock ?? 0) > 0);
  return firstAvailable ? optionsForVariant(firstAvailable) :
    variants[0] ? optionsForVariant(variants[0]) : {};
}

// If a real catalogue contains an incomplete option matrix, choosing a value
// moves to the closest valid SKU rather than leaving impossible selections.
export function withOption(
  variants: Variant[],
  selected: SelectedOptions,
  name: string,
  value: string,
): SelectedOptions {
  const requested = { ...selected, [name]: value };
  const exact = selectedVariant(variants, requested);
  if (exact) return optionsForVariant(exact);

  const candidates = variants.filter((variant) => optionsForVariant(variant)[name] === value);
  if (!candidates.length) return selected;
  const scored = candidates.map((variant) => ({
    variant,
    score: Object.entries(selected).filter(([key, existing]) =>
      key !== name && optionsForVariant(variant)[key] === existing).length,
  }));
  scored.sort((a, b) => b.score - a.score);
  return optionsForVariant(scored[0].variant);
}
