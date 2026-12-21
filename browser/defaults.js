// Default settings. Your own words (name, address, account numbers) go in the options page;
// they are stored only in this browser profile and never leave your machine.
const RECMODE_DEFAULTS = {
  alwaysOn: false,          // guard even when recmode is off
  words: [],                // e.g. your full name, home address, customer numbers
  maskEmails: true,         // every email address on the page
  maskCards: true,          // card numbers (checked with the Luhn algorithm)
  maskIban: true,           // IBANs
  maskPhones: true,         // international phone numbers (+...)
  blockSites: [             // whole page hidden on these domains (and their subdomains)
    "paypal.com", "revolut.com", "wise.com", "stripe.com", "checkout.stripe.com", "klarna.com",
    "swedbank.lt", "seb.lt", "luminor.lt", "citadele.lt", "siauliubankas.lt",
    "ziraatbank.com.tr", "isbank.com.tr", "garantibbva.com.tr", "akbank.com", "yapikredi.com.tr",
    "enpara.com", "qnb.com.tr", "vakifbank.com.tr", "halkbank.com.tr", "denizbank.com", "papara.com"
  ],
  blockKeywords: [          // whole page hidden when the address contains one of these
    "bank", "checkout", "payment", "billing", "/pay/", "wallet", "odeme", "sepet/onay"
  ],
  blockPaymentForms: true,  // hide the page when it shows card-number fields
  blockText: "🔒 Hidden by recmode"
};
