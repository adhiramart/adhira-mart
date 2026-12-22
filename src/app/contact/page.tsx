import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Contact Us | AdhiraMart",
  description:
    "Get in touch with AdhiraMart for help with orders, delivery, returns, or product questions.",
};

/**
 * Store contact details — fill these in.
 * A card is only shown when its value is set, so empty entries never appear on the site.
 */
const CONTACT_DETAILS = {
  /** e.g. "support@yourdomain.com" */
  email: "support@adhiramart.com",
  /** Displayed as written, e.g. "+91 98765 43210" */
  phone: "",
  /** WhatsApp number in international format, digits only, e.g. "919876543210" */
  whatsapp: "",
  /** Multi-line postal address, one line per array item */
  address: [] as string[],
  /** e.g. "Mon – Sat, 10:00 AM – 7:00 PM IST" */
  hours: "24/7 — every day of the year",
};

type IconName = "mail" | "phone" | "chat" | "pin" | "clock" | "truck" | "return" | "box" | "lock";

function Icon({ name, className = "w-5 h-5" }: { name: IconName; className?: string }) {
  const paths: Record<IconName, React.ReactNode> = {
    mail: (
      <>
        <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 7l8 6 8-6" />
      </>
    ),
    phone: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6.6 3.75h2.1l1.3 4.2-1.9 1.3a11 11 0 006.65 6.65l1.3-1.9 4.2 1.3v2.1a2 2 0 01-2 2A15.75 15.75 0 014.6 5.75a2 2 0 012-2z"
      />
    ),
    chat: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 20.25c4.56 0 8.25-3.36 8.25-7.5S16.56 5.25 12 5.25 3.75 8.61 3.75 12.75c0 1.6.55 3.08 1.49 4.3L4.5 20.25l3.48-1.1a8.9 8.9 0 004.02 1.1z"
      />
    ),
    pin: (
      <>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 21s-6.75-5.6-6.75-11.25a6.75 6.75 0 0113.5 0C18.75 15.4 12 21 12 21z" />
        <circle cx="12" cy="9.75" r="2.25" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="8.25" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 7.5V12l3 1.75" />
      </>
    ),
    truck: (
      <>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 7.5h10.5v7.5H3.75zM14.25 10.5h3.5l2.5 2.5v2h-6z" />
        <circle cx="7.5" cy="17.25" r="1.5" />
        <circle cx="17.25" cy="17.25" r="1.5" />
      </>
    ),
    return: (
      <>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12a7.5 7.5 0 0113.2-4.8M19.5 12a7.5 7.5 0 01-13.2 4.8" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.25 7.5h3.75V3.75M9.75 16.5H6v3.75" />
      </>
    ),
    box: (
      <>
        <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5L12 3.75 3.75 7.5v9L12 20.25l8.25-3.75v-9z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 7.5L12 11.25l8.25-3.75M12 11.25v9" />
      </>
    ),
    lock: (
      <>
        <rect x="5.25" y="10.5" width="13.5" height="9.75" rx="2" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 10.5V7.5a3.75 3.75 0 017.5 0v3" />
      </>
    ),
  };

  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.75" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

interface ContactChannel {
  icon: IconName;
  title: string;
  description: string;
  lines: string[];
  href?: string;
  cta?: string;
  external?: boolean;
}

function getContactChannels(): ContactChannel[] {
  const { email, phone, whatsapp, address, hours } = CONTACT_DETAILS;
  const channels: ContactChannel[] = [];

  if (email) {
    channels.push({
      icon: "mail",
      title: "Email Us",
      description: "Best for order questions, returns, and product enquiries.",
      lines: [email],
      href: `mailto:${email}`,
      cta: "Send an email",
    });
  }
  if (phone) {
    channels.push({
      icon: "phone",
      title: "Call Us",
      description: "Speak with our team for quick help with an order.",
      lines: [phone],
      href: `tel:${phone.replace(/[^\d+]/g, "")}`,
      cta: "Call now",
    });
  }
  if (whatsapp) {
    channels.push({
      icon: "chat",
      title: "WhatsApp",
      description: "Message us anytime and we'll reply as soon as we can.",
      lines: [`+${whatsapp}`],
      href: `https://wa.me/${whatsapp.replace(/\D/g, "")}`,
      cta: "Start a chat",
      external: true,
    });
  }
  if (address.length > 0) {
    channels.push({
      icon: "pin",
      title: "Visit Us",
      description: "Our studio and dispatch address.",
      lines: address,
      href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address.join(", "))}`,
      cta: "Open in Maps",
      external: true,
    });
  }
  if (hours) {
    channels.push({
      icon: "clock",
      title: "Support Hours",
      description: "When our team is available to help.",
      lines: [hours],
    });
  }

  return channels;
}

// Answers taken from what the store already promises elsewhere on the site
const HELP_TOPICS: { icon: IconName; title: string; answer: string }[] = [
  {
    icon: "truck",
    title: "Delivery times",
    answer:
      "Orders are dispatched within 24 hours. Standard shipping takes 3–5 business days, with live tracking via SMS and email.",
  },
  {
    icon: "return",
    title: "Returns & exchanges",
    answer:
      "We offer a 7-day hassle-free return and exchange policy on unused items with original tags and packaging intact.",
  },
  {
    icon: "box",
    title: "Free shipping",
    answer:
      "Shipping is free on orders over $100. Your cart shows how close you are to unlocking it.",
  },
  {
    icon: "lock",
    title: "Secure payments",
    answer:
      "Checkout is powered by Shopify with fully encrypted, secure payments.",
  },
];

export default function ContactPage() {
  const channels = getContactChannels();

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2E251F]">
      {/* Hero Split */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 sm:pt-12 pb-12 sm:pb-20">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs sm:text-sm text-[#75695E] font-medium mb-6 sm:mb-8"
        >
          <Link href="/" className="hover:text-[#845731] transition-colors">
            Home
          </Link>
          <span>&rsaquo;</span>
          <span className="text-[#2E251F] font-semibold">Contact Us</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-center">
          <div className="space-y-5">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#9A6E4B] font-semibold">
              CONTACT US
            </p>
            <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-[#2E251F] leading-[1.08] text-balance">
              We&apos;d love to hear from you
            </h1>
            <p className="text-sm sm:text-base text-[#75695E] leading-relaxed">
              Whether you have a question about an order, need help choosing the
              right piece for your home, or simply want to share how a product
              has found its place in your everyday rituals &mdash; our team is
              here for you.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              {channels[0]?.href ? (
                <a
                  href={channels[0].href}
                  {...(channels[0].external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-[#845731] hover:bg-[#6E4726] text-white text-sm font-medium px-7 py-3 transition-colors shadow-xs"
                >
                  <span>{channels[0].cta}</span>
                  <span>&rarr;</span>
                </a>
              ) : (
                <Link
                  href="/account"
                  prefetch={false}
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-[#845731] hover:bg-[#6E4726] text-white text-sm font-medium px-7 py-3 transition-colors shadow-xs"
                >
                  <span>Track Your Order</span>
                  <span>&rarr;</span>
                </Link>
              )}
              <Link
                href="/collections/all"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-[#EDE5DB] hover:bg-[#E3D8CB] text-[#2E251F] text-sm font-medium px-7 py-3 transition-colors"
              >
                Continue Shopping
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="relative w-full aspect-[4/3.2] rounded-2xl sm:rounded-3xl overflow-hidden bg-[#EDE5DB] shadow-[0_14px_34px_rgba(44,32,20,0.08)]">
              <Image
                src="/assets/home/home-decor-hero.webp"
                alt="Warm, handcrafted home decor from AdhiraMart"
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 560px"
              />
            </div>

            <div className="absolute bottom-3 right-3 sm:bottom-5 sm:right-5 bg-white/95 border border-[#EAE1D6] rounded-2xl px-4 py-2.5 sm:px-5 sm:py-3.5 shadow-[0_10px_28px_rgba(44,32,20,0.1)]">
              <p className="font-editorial text-xl sm:text-3xl font-bold text-[#845731] leading-none">
                24/7
              </p>
              <p className="text-[10.5px] sm:text-[11px] font-medium text-[#75695E] mt-1">
                Customer Support
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Ways to Reach Us (only channels with details filled in) */}
      {channels.length > 0 && (
        <section className="w-full bg-[#EFE9DF] py-12 sm:py-16">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10">
            <div className="max-w-xl mb-8 sm:mb-10">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#9A6E4B] font-semibold mb-1.5">
                GET IN TOUCH
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#2E251F]">
                Ways to reach us
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-4 sm:gap-6">
              {channels.map((channel) => (
                <div
                  key={channel.title}
                  className="bg-white border border-[#EAE1D6] rounded-2xl p-5 sm:p-6 shadow-[0_2px_10px_rgba(44,32,20,0.04)] flex flex-col gap-3"
                >
                  <span className="w-10 h-10 rounded-xl bg-[#F4ECE2] text-[#845731] inline-flex items-center justify-center">
                    <Icon name={channel.icon} />
                  </span>
                  <h3 className="font-editorial text-lg font-bold text-[#2E251F]">
                    {channel.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#75695E] leading-relaxed">
                    {channel.description}
                  </p>
                  <div className="text-sm font-semibold text-[#2E251F] break-words">
                    {channel.lines.map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                  </div>
                  {channel.href && (
                    <a
                      href={channel.href}
                      {...(channel.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="mt-auto pt-1 inline-flex items-center gap-1.5 text-sm font-medium text-[#845731] hover:text-[#6E4726] transition-colors"
                    >
                      <span>{channel.cta}</span>
                      <span>&rarr;</span>
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Quick Answers */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-20">
        <div className="max-w-xl mb-8 sm:mb-10">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#9A6E4B] font-semibold mb-1.5">
            QUICK ANSWERS
          </p>
          <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#2E251F]">
            Before you reach out
          </h2>
          <p className="text-sm text-[#75695E] leading-relaxed mt-2">
            Most questions are answered right here.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {HELP_TOPICS.map((topic) => (
            <div
              key={topic.title}
              className="bg-white border border-[#EAE1D6] rounded-2xl p-5 sm:p-6 flex items-start gap-4 shadow-[0_2px_10px_rgba(44,32,20,0.03)]"
            >
              <span className="w-10 h-10 rounded-xl bg-[#F4ECE2] text-[#845731] inline-flex items-center justify-center shrink-0">
                <Icon name={topic.icon} />
              </span>
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-bold text-[#2E251F]">{topic.title}</h3>
                <p className="text-xs sm:text-sm text-[#75695E] leading-relaxed mt-1">
                  {topic.answer}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Order help banner */}
        <div className="mt-8 sm:mt-12 bg-white border border-[#EAE1D6] rounded-3xl p-6 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-[0_4px_20px_rgba(44,32,20,0.04)]">
          <div className="space-y-1.5">
            <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[#2E251F]">
              Looking for an existing order?
            </h2>
            <p className="text-sm text-[#75695E] leading-relaxed max-w-xl">
              Sign in to your account to see order status, past purchases, and
              saved addresses in one place.
            </p>
          </div>
          <Link
            href="/account"
            prefetch={false}
            className="min-h-[44px] shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-[#845731] hover:bg-[#6E4726] text-white text-sm font-medium px-7 py-3 transition-colors shadow-xs"
          >
            <span>Go to My Account</span>
            <span>&rarr;</span>
          </Link>
        </div>
      </section>

      {/* Philosophy Quote Banner (same style as the home page) */}
      <section className="relative w-full h-[220px] sm:h-[300px] bg-[#3E2C1E] overflow-hidden flex items-center justify-center">
        <Image
          src="/assets/home/home-decor-banner.webp"
          alt=""
          fill
          className="object-cover opacity-35"
          sizes="100vw"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#2E2015]/60 via-[#3E2C1E]/55 to-[#2E2015]/75"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-2xl mx-auto px-6 text-center space-y-3">
          <p className="font-editorial italic font-bold text-white text-2xl sm:text-4xl leading-snug">
            &ldquo;Breathe in, shop slow.&rdquo;
          </p>
          <Link
            href="/our-story"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#DDA377] hover:text-white transition-colors"
          >
            <span>Read Our Story</span>
            <span>&rarr;</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
