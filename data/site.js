// Central site + business info. Edit here; every page reads from this file.

export const SITE = {
  name: "Magnifying ECOM",
  company: "Magnifying Solutions",
  short: "ME",
  subtitle: "IT Hardware Distribution",
  since: 2008,
  email: "sales@megajaipur.com",
  hours: "Mon–Sat, 10 AM – 8 PM",
  callSales: { label: "77 33 88 9000", tel: "+917733889000" },
  counterPhone: { label: "+91 77338 84000", tel: "+917733884000" },
  whatsapp: "917733884000",
  whatsappSales: { label: "+91 70738 88300", num: "917073888300" },
  jaipur: {
    title: "Jaipur — warehouse & counter",
    address: "22 Godown, Sudarshanpura Industrial Area, Jaipur, Rajasthan 302006",
    phone: "+91 77338 84000",
    tel: "+917733884000",
    map: "https://www.google.com/maps/search/?api=1&query=22+Godown+Sudarshanpura+Industrial+Area+Jaipur",
  },
  kota: {
    title: "Kota — retail counter",
    address: "349, Shopping Center, Near Jain Mandir, Kota, Rajasthan 324007",
    whatsapp: "919460193000",
    map: "https://www.google.com/maps/search/?api=1&query=Shopping+Center+Near+Jain+Mandir+Kota",
  },
  bank: {
    beneficiary: "Magnifying ECOM",
    account: "12342320000433",
    ifsc: "HDFC0001430",
    branch: "Subhash Nagar, Jaipur",
  },
  dispatchCutoff: "4 PM",
  courierFee: 340,
};

export const DESKS = [
  { name: "Sales — Jaipur", num: "70738 88300" },
  { name: "Billing counter", num: "83028 85197" },
  { name: "Sales — rest of Rajasthan", num: "94601 93000" },
  { name: "Sales — rest of India", num: "78499 09082" },
  { name: "Laptop accessories", num: "83028 85196" },
  { name: "CCTV surveillance", num: "83028 85193" },
  { name: "Networking", num: "78498 31942" },
  { name: "Printer accessories", num: "78498 31945" },
  { name: "Dispatch", num: "83028 85194" },
  { name: "RMA / replacements", num: "93588 61191" },
];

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
