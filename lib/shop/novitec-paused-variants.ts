// These NOVITEC exhaust options are absent from both 2027 lists. Keep the
// Shopify records for past orders, and remove an ID here when supply resumes.
// Match exact variant IDs so unrelated sold-out parts and replacement SKUs stay visible.
const paused = new Set([
  'gid://shopify/ProductVariant/68358455722037', // C1 200 20
  'gid://shopify/ProductVariant/68358455820341', // C1 570 25
  'gid://shopify/ProductVariant/68358458015797', // C1 720 25
  'gid://shopify/ProductVariant/44928782663733', // C1 750 25
  'gid://shopify/ProductVariant/68358460276789', // C1 765 25
  'gid://shopify/ProductVariant/44924346564661', // F1 012 20
  'gid://shopify/ProductVariant/44926838898741', // F1 012 21
  'gid://shopify/ProductVariant/44926841454645', // F1 012 71
  'gid://shopify/ProductVariant/44964177936437', // F1 090 25
  'gid://shopify/ProductVariant/44964189896757', // F1 090 26
  'gid://shopify/ProductVariant/68345682329653', // F1 222 40
  'gid://shopify/ProductVariant/68345682985013', // F1 222 41
  'gid://shopify/ProductVariant/68345573113909', // F1 296 25
  'gid://shopify/ProductVariant/68345573769269', // F1 296 26
  'gid://shopify/ProductVariant/45189044305973', // F1 444 70
  'gid://shopify/ProductVariant/45189044207669', // F1 444 71
  'gid://shopify/ProductVariant/68345672368181', // F1 458 40
  'gid://shopify/ProductVariant/68345672433717', // F1 458 41
  'gid://shopify/ProductVariant/68345668468789', // F1 458 45
  'gid://shopify/ProductVariant/68345668534325', // F1 458 46
  'gid://shopify/ProductVariant/68345646972981', // F1 488 46
  'gid://shopify/ProductVariant/68345647628341', // F1 488 47
  'gid://shopify/ProductVariant/68345619218485', // F1 488 70
  'gid://shopify/ProductVariant/68345620496437', // F1 488 75
  'gid://shopify/ProductVariant/68345651593269', // F1 555 41
  'gid://shopify/ProductVariant/44908948848693', // F1 666 13
  'gid://shopify/ProductVariant/44908941705269', // F1 666 20
  'gid://shopify/ProductVariant/44908947570741', // F1 666 21
  'gid://shopify/ProductVariant/44932129095733', // F1 812 40
  'gid://shopify/ProductVariant/44932185980981', // F1 812 41
  'gid://shopify/ProductVariant/44932129128501', // F1 812 70
  'gid://shopify/ProductVariant/68279945953333', // F1 849 25
  'gid://shopify/ProductVariant/68279946051637', // F1 849 26
  'gid://shopify/ProductVariant/68346717667381', // L1 222 62
  'gid://shopify/ProductVariant/68346717569077', // L1 222 65
  'gid://shopify/ProductVariant/68346734379061', // L1 333 81
  'gid://shopify/ProductVariant/44929836449845', // L1 444 20
  'gid://shopify/ProductVariant/44929943633973', // L1 444 21
  'gid://shopify/ProductVariant/68346703183925', // L1 555 20
  'gid://shopify/ProductVariant/68346728251445', // L1 555 21
  'gid://shopify/ProductVariant/68346728382517', // L1 555 22
]);

export function isOfferedVariant(variant: { id: string }) {
  return !paused.has(variant.id);
}
