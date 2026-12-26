// داده ی ساختاریافته برای گوگل؛ علامت < را امن می کند
export function jsonLdScript(data: object) {
  return { type: 'application/ld+json', innerHTML: JSON.stringify(data).replace(/</g, '\\u003c') }
}