export const faNum = (n: number | string) =>
  String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]!);
export const formatPrice = (n: number) => `${n.toLocaleString("fa-IR")} تومان`;
