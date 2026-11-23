// Central site + business info. Edit here; every page reads from this file.

export const SITE = {
  name: "Magnifying ECOM",
  company: "Magnifying Solutions",
  legalName: "Magnifying Solutions Private Limited",
  short: "ME",
  subtitle: "IT Hardware Distribution",
  since: 2013,
  // Contact details as published on magnifyinggroup.com
  email: "enquiry@magnifyinggroup.com",
  salesEmail: "sales@magnifyinggroup.com",
  accountsEmail: "accounts@magnifyinggroup.com",
  serviceEmail: "service@magnifyinggroup.com",
  hours: "Mon–Sat, 10 AM – 7 PM",
  callSales: { label: "+91 92522 52525", tel: "+919252252525" },
  counterPhone: { label: "+91 92522 52525", tel: "+919252252525" },
  whatsapp: "919252252525",
  whatsappSales: { label: "+91 92522 52525", num: "919252252525" },
  gstin: "08AAICM6240R1ZT",
  cin: "U72900RJ2013PTC042680",
  city: "Kota",
  // Head office, counter and dispatch point — Kota, Rajasthan.
  kota: {
    title: "Kota — head office & counter",
    street: "349, Shopping Centre, Near Jain Mandir",
    postalCode: "324007",
    address: "349, Shopping Centre, Near Jain Mandir, Kota (Raj.) 324007, India",
    phone: "+91 92522 52525",
    tel: "+919252252525",
    whatsapp: "919252252525",
    map: "https://www.google.com/maps/place/Magnifying+Solutions+Pvt.+Ltd./@25.1695752,75.8479424,20z/data=!4m6!3m5!1s0x396f9b2b8ea77cad:0x6d98c76874b4eda8!8m2!3d25.1698665!4d75.8479927!16s%2Fg%2F11jzqqpm4q",
    geo: { lat: 25.1698665, lng: 75.8479927 },
  },
  // Bank details for NEFT/RTGS — set BANK_ACCOUNT_NUMBER / BANK_IFSC / BANK_BRANCH in the environment.
  // Until they are set, the site asks customers to get the details from the accounts desk instead.
  bank: {
    beneficiary: process.env.BANK_BENEFICIARY || "Magnifying Solutions Private Limited",
    account: process.env.BANK_ACCOUNT_NUMBER || "",
    ifsc: process.env.BANK_IFSC || "",
    branch: process.env.BANK_BRANCH || "",
  },
  accountsPhone: { label: "+91 73740 06421", tel: "+917374006421" },
  social: [
    { name: "Instagram", url: "https://www.instagram.com/msplhub/" },
    { name: "Facebook", url: "https://www.facebook.com/profile.php?id=61591811339548" },
    { name: "LinkedIn", url: "https://www.linkedin.com/in/magnifying-solutions-pvt-ltd-40135b451/" },
    { name: "X", url: "https://x.com/Magnifyingsolu" },
    { name: "YouTube", url: "https://www.youtube.com/@MagnifyingSolutions-p2l" },
    { name: "Threads", url: "https://www.threads.com/@msplhub" },
  ],
  dispatchCutoff: "4 PM",
  courierFee: 340,
};

// Department lines as published on magnifyinggroup.com/contact (phone lines — "wa" marks the WhatsApp number).
export const DESKS = [
  { name: "Main line · WhatsApp", num: "92522 52525", wa: true },
  { name: "Marketing / Sales", num: "73740 06433" },
  { name: "Marketing / Sales", num: "73740 06437" },
  { name: "CCTV technical support", num: "73740 06423" },
  { name: "CCTV technical support", num: "73740 06424" },
  { name: "IT department", num: "73740 06435" },
  { name: "Hardware service", num: "73740 06422" },
  { name: "Accounts", num: "73740 06421" },
  { name: "Accounts", num: "73740 06440" },
  { name: "Logistics & transport", num: "73740 06439" },
];
export const telHref = (num) => `tel:+91${String(num).replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "")}`;
export const deskHref = (d) => (d.wa ? waLink(d.num) : telHref(d.num));
export const bankReady = () => !!(SITE.bank.account && SITE.bank.ifsc);

export const waLink = (num, text) =>
  `https://wa.me/91${String(num).replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "")}${
    text ? `?text=${encodeURIComponent(text)}` : ""
  }`;

export const IMG = (path, w = 640) => {
  if (!path) return null;
  if (path.startsWith("/products/")) return path; // self-hosted official images
  return `https://megajaipur.com/_next/image?url=${encodeURIComponent(path)}&w=${w}&q=75`;
};

export const BANNERS = [
  "/uploads/banners/bc210818-5b82-4371-b7da-38d3f90443a1.png",
  "/uploads/banners/56410aa8-5a18-4bbf-91df-e5a0e8d57cee.png",
];

export const rupee = (n) => "₹" + Number(n).toLocaleString("en-IN");
