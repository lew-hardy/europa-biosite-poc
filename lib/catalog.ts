import mockProducts from '../data/mock-products.json' with { type: 'json' };
export const sites = { alpha: 'Alpha Bioscience', beta: 'Beta Research' } as const;
export type Site = keyof typeof sites;
export function isSite(value: string): value is Site { return Object.hasOwn(sites, value); }
export type Offer = { price: number; stock: number };
export type Variant = { sku: string; size: string; offers: Partial<Record<Site, Offer>> };
export type Product = { id: string; name: string; category: string; attribute: string; description: string; variants: Variant[] };
// Mock representation of records delivered by Europa Biosite's planned central API.
const products: Product[] = mockProducts as Product[];
export function catalogue(site: Site): Product[] { return products.map(p=>({...p,variants:p.variants.filter(v=>v.offers[site]).map(v=>({...v,offers:{[site]:v.offers[site]}}))})).filter(p=>p.variants.length); }
export function getProduct(site: Site,id:string){return catalogue(site).find(p=>p.id===id);}
export function search(site:Site, q:string, category:string, attribute:string, page:number){
 const query=q.trim().toLowerCase(); const all=catalogue(site);
 const matching=all.filter(p=>[p.name,p.category,p.attribute,...p.variants.map(v=>v.sku)].some(v=>v.toLowerCase().includes(query)));
 const facets=(items:Product[],key:'category'|'attribute')=>Object.entries(items.reduce<Record<string,number>>((acc,p)=>{acc[p[key]]=(acc[p[key]]??0)+1;return acc;},{})).sort(([a],[b])=>a.localeCompare(b));
 const filtered=matching.filter(p=>(!category||p.category===category)&&(!attribute||p.attribute===attribute)).sort((a,b)=>Number(b.variants.some(v=>v.sku.toLowerCase()===query))-Number(a.variants.some(v=>v.sku.toLowerCase()===query))||a.name.localeCompare(b.name));
 const pageSize=4,total=filtered.length,pages=Math.max(1,Math.ceil(total/pageSize)); const current=Math.min(pages,Math.max(1,Number.isSafeInteger(page)?page:1));
 return {items:filtered.slice((current-1)*pageSize,current*pageSize),total,pages,page:current,categories:facets(matching.filter(p=>!attribute||p.attribute===attribute),'category'),attributes:facets(matching.filter(p=>!category||p.category===category),'attribute')};
}
export const money=(value:number)=>new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP'}).format(value);
