import type { Locale } from "./i18n";

export const companyMapUrl = "https://maps.app.goo.gl/P1YyVHoCdGBd9ef37";
export const companyEmail = "info@bzmagnet.com";

export const contactLabels: Record<Locale, { email: string; whatsapp: string; phone: string; call: string; address: string }> = {
  en: { email: "Email", whatsapp: "WhatsApp", phone: "Phone", call: "Call us", address: "Address" },
  es: { email: "Correo electrónico", whatsapp: "WhatsApp", phone: "Teléfono", call: "Llámenos", address: "Dirección" },
  pt: { email: "E-mail", whatsapp: "WhatsApp", phone: "Telefone", call: "Ligue para nós", address: "Endereço" },
  ar: { email: "البريد الإلكتروني", whatsapp: "واتساب", phone: "الهاتف", call: "اتصل بنا", address: "العنوان" },
  ru: { email: "Электронная почта", whatsapp: "WhatsApp", phone: "Телефон", call: "Позвонить", address: "Адрес" },
};

function internationalNumber(value?: string) {
  const label = value?.trim();
  if (!label || !/^\+?[\d\s().-]+$/.test(label)) return null;

  const digits = label.replace(/\D/g, "").replace(/^00/, "");
  return /^[1-9]\d{6,14}$/.test(digits) ? { digits, label } : null;
}

export function companyContactNumbers(phoneValue?: string, whatsappValue?: string) {
  const phone = internationalNumber(phoneValue);
  const whatsapp = internationalNumber(whatsappValue?.trim() || phoneValue);
  return {
    phone: phone ? { label: phone.label, href: "tel:+" + phone.digits } : null,
    whatsapp: whatsapp ? { label: whatsapp.label, href: "https://wa.me/" + whatsapp.digits } : null,
    sharedNumber: Boolean(phone && whatsapp && phone.digits === whatsapp.digits),
  };
}
