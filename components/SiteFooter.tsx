import Image from "next/image";
import Link from "next/link";
import { companyContactNumbers, companyEmail, companyMapUrl, contactLabels } from "@/lib/contact";
import { type Locale, localePath } from "@/lib/i18n";
import { uiCopy } from "@/lib/ui-copy";

const equipment = [
  "conveyor-magnetic-separation",
  "mineral-bulk-separation",
  "recycling-metal-sorting",
  "process-magnets-filters",
] as const;

const industries = ["mining-minerals", "cement-aggregates", "recycling", "coal-bulk-handling"] as const;

export function SiteFooter({ locale }: { locale: Locale }) {
  const { footer: copy, author, policy, listing } = uiCopy[locale];
  const labels = contactLabels[locale];
  const { phone, whatsapp, sharedNumber } = companyContactNumbers(
    process.env.BZMAGNET_PUBLIC_PHONE,
    process.env.BZMAGNET_PUBLIC_WHATSAPP,
  );
  const address = process.env.BZMAGNET_PUBLIC_ADDRESS;

  return (
    <footer className="footer">
      <div className="shell">
        <div className="footer-grid">
          <div>
            <Link className="site-brand" href={localePath(locale)}>
              <Image src="/brand/bzmagnet-logo.png" alt="BZMAGNET Mechanical Solutions" width={135} height={72} />
            </Link>
            <p>{copy.description}</p>
            <div className="footer-contact">
              <a href={`mailto:${companyEmail}`}>{companyEmail}</a>
              {whatsapp && (
                <a href={whatsapp.href} target="_blank" rel="noopener noreferrer">
                  {labels.whatsapp}: <bdi>{whatsapp.label}</bdi>
                </a>
              )}
              {phone && (
                <a href={phone.href}>
                  {sharedNumber ? labels.call : <>{labels.phone}: <bdi>{phone.label}</bdi></>}
                </a>
              )}
              <a href={companyMapUrl} target="_blank" rel="noopener noreferrer">{address || "Google Maps"} ↗</a>
            </div>
          </div>
          <FooterColumn title={copy.equipment}>
            {equipment.map((slug, index) => (
              <Link key={slug} href={localePath(locale, `products/${slug}`)}>{copy.equipmentLinks[index]}</Link>
            ))}
          </FooterColumn>
          <FooterColumn title={copy.industries}>
            {industries.map((slug, index) => (
              <Link key={slug} href={localePath(locale, `industry-solutions/${slug}`)}>{copy.industryLinks[index]}</Link>
            ))}
            <Link href={localePath(locale, "solutions")}>{listing.solution}</Link>
          </FooterColumn>
          <FooterColumn title={copy.news}>
            <Link href={localePath(locale, "news")}>{copy.news}</Link>
            <Link href={localePath(locale, "blog")}>{copy.blog}</Link>
            <Link href={localePath(locale, "editorial-policy")}>{policy.title}</Link>
            <Link href={localePath(locale, "authors/editorial-team")}>{author.title}</Link>
          </FooterColumn>
          <FooterColumn title={copy.about}>
            <Link href={localePath(locale, "about-contact")}>{copy.about}</Link>
            <Link href={localePath(locale, "request-quote")}>{copy.quote}</Link>
          </FooterColumn>
        </div>
        <div className="footer-bottom">
          <small>© {new Date().getFullYear()} BZMAGNET. {copy.copyright}</small>
          <div>
            <Link href={localePath(locale, "privacy")}>{copy.privacy}</Link>
            <Link href={localePath(locale, "terms")}>{copy.terms}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return <div className="footer-column"><strong>{title}</strong>{children}</div>;
}
