import type { Product, Site, Variant } from './catalog.ts';

// Existing demo products only have a pack size. More complex ranges can add
// named dimensions, without changing the commerce service's SKU-based lookup.
export function variantOptions(variant: Variant): Record<string, string> {
  return variant.options && Object.keys(variant.options).length
    ? variant.options
    : { 'Pack size': variant.size };
}

export function optionGroups(variants: Variant[]): { name: string; values: string[] }[] {
  const groups = new Map<string, string[]>();
  for (const variant of variants) {
    for (const [name, value] of Object.entries(variantOptions(variant))) {
      const values = groups.get(name) ?? [];
      if (!values.includes(value)) values.push(value);
      groups.set(name, values);
    }
  }
  return [...groups].map(([name, values]) => ({ name, values }));
}

export function findMatchingVariant(
  variants: Variant[],
  selection: Record<string, string>,
): Variant | undefined {
  const entries = Object.entries(selection);
  return variants.find((variant) => {
    const options = variantOptions(variant);
    return Object.keys(options).length === entries.length
      && entries.every(([name, value]) => options[name] === value);
  });
}

export function variantBySku(variants: Variant[], site: Site, sku = ''): Variant | undefined {
  const query = sku.trim().toLowerCase();
  return query ? variants.find((variant) => variant.offers[site] && variant.sku.toLowerCase() === query) : undefined;
}

export function initialVariant(variants: Variant[], site: Site, sku = ''): Variant | undefined {
  return variantBySku(variants, site, sku)
    ?? variants.find((variant) => (variant.offers[site]?.stock ?? 0) > 0)
    ?? variants.find((variant) => variant.offers[site]);
}

export function productImages(product: Product): string[] {
  if (product.images?.length) return product.images;
  switch (product.category) {
    case 'Antibodies':
      return ['/mock-products/antibody-front.svg', '/mock-products/antibody-side.svg'];
    case 'Assay kits':
      return ['/mock-products/assay-kit.svg'];
    case 'Proteins':
      return ['/mock-products/protein-vial.svg'];
    default:
      return ['/mock-products/lab-sample.svg'];
  }
}
