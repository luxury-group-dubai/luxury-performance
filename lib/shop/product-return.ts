// Only current catalogue pages can override a product's verified fallback.
// Old /shop/... entries may still exist in a tab's history after migration.
export function catalogueSource(path: string) {
  return /^\/(?:shop|search|collectibles|in-stock|brands\/(?:valvetronic|capristo|gintani|fi-exhaust)|brands\/zacoe(?:\/(?:lamborghini|ferrari|bmw|mclaren)(?:\/[a-z0-9-]+)?)?|brands\/techart(?:\/(?:911|cayenne))?|brands\/novitec(?:\/(?:ferrari|mclaren|rolls-royce)(?:\/[a-z0-9-]+){0,2}|\/lamborghini(?:\/[a-z0-9-]+){0,3})?|categories\/[a-z0-9-]+|vehicles(?:\/[a-z0-9-]+){1,3})$/.test(path);
}
