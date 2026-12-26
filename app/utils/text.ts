// متن چند پاراگرافی را (با خط خالی جدا شده) به آرایه ی پاراگراف تبدیل می کند
export function paragraphs(text: string) {
  return text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
}