export const site = {
  name: "Acceleron Autos",
  tagline: "Performance & premium cars, hand-picked in Manchester",
  url: "https://acceleronautos.co.uk",
  phoneDisplay: "+44 161 496 0142",
  phoneHref: "tel:+441614960142",
  whatsappNumber: "447700900142",
  email: "hello@acceleronautos.co.uk",
  address: {
    line1: "14 Turbine Way, Trafford Park",
    line2: "Manchester M17 1WA",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Trafford+Park+Manchester+M17+1WA",
  },
  hours: [
    { days: "Monday – Friday", time: "9:00 – 18:30" },
    { days: "Saturday", time: "9:00 – 17:00" },
    { days: "Sunday", time: "10:30 – 16:00" },
  ],
  navLinks: [
    { href: "/inventory", label: "Inventory" },
    { href: "/compare", label: "Compare" },
    { href: "/book-test-drive", label: "Book Test Drive" },
    { href: "/contact", label: "Contact" },
  ],
};

export function whatsappLink(message: string): string {
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;
}