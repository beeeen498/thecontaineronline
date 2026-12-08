// ─── Translations ─────────────────────────────────────────────
// All English and Hebrew text lives here.
// Usage: const t = translations[language.toLowerCase()]
// Then use t.nav.home, t.about.heading, etc.

export const translations = {
  // ─── English ────────────────────────────────────────────────
  english: {
    // ─── SEO meta tags (Google results, WhatsApp/Facebook previews) ─
    seo: {
      siteName: "The Container",
      locale: "en_US",
      availableAt: "available at The Container",
      home: {
        title: "The Container | Art & Fashion",
        description: "The Container — a unique studio for handmade ceramic art and authentic luxury fashion. Based in Israel.",
      },
      art: {
        title: "Art",
        description: "Handmade ceramic art — vases, cups, bowls, plates, ashtrays and more. Each piece crafted with passion and attention to detail.",
      },
      fashion: {
        title: "Fashion",
        description: "Authentic luxury fashion — bags, shoes, belts, wallets, shirts and more. New and second-hand items from leading designers.",
      },
      info: {
        title: "Info",
        description: "Learn about the designers and brands that are being sold at The Container. Articles about art and fashion.",
      },
      terms: {
        title: "Terms of Service",
        description: "Terms of Service and Cancellation Policy for The Container.",
      },
      privacy: {
        title: "Privacy Policy",
        description: "Privacy Policy for The Container — how we collect, use and protect your data.",
      },
      notFound: { title: "404 — Page Not Found" },
      articleNotFound: { title: "Article Not Found" },
    },

    // ─── Banner (top of every page) ───────────────────────
    banner: {
      freeShipping: "Free shipping",
      legit: "100% Legit",
    },

    // ─── Nav ──────────────────────────────────────────────
    nav: {
      home: "Home",
      about: "About",
      fashion: "Fashion",
      art: "Art",
      info: "Info",
      contact: "Contact",
    },

    // ─── Footer ───────────────────────────────────────────
    footer: {
      quickLinks: "Quick Links",
      followUs: "Follow Us",
      tagline: "Art & Fashion",
      copyright: "The Container. All rights reserved.",
    },

    // ─── Home page main heading (hidden, for Google and screen readers)
    home: {
      heading: "The Container: handmade ceramic art and luxury fashion",
    },

    // ─── About Section ────────────────────────────────────
    about: {
      heading: "About Us",
      text: "Welcome to 'The Container' where art and fashion meet.\n'The Container' is a unique studio for ceramic art and second-hand luxury brand items, whether previously used or kept in pristine condition. Here, you'll find unique, high-quality items that tell a story of beauty and style.\n\nI am Daniel Kedem, an artist and fashion enthusiast.\nAll of my artworks are handcrafted, utilizing both modern and traditional techniques. Each piece in the studio results from a passion for art, attention to detail, and a love for aesthetics.",
    },

    // ─── Featured Items ───────────────────────────────────
    featuredItems: {
      fashionHeading: "Featured Fashion Items:",
      artHeading: "Featured Art Items:",
      fashionText:
        "Our fashion collection offers new and second-hand authentic items from leading designers. From wallets, bags, and belts to a selection of shoes every sneakerhead must have in their collection.",
      artText:
        "Explore our unique, handmade art pieces including vases, cups, ashtrays, plates, and more. Each piece is meticulously crafted with attention to detail and a passion for beauty.",
      buttonText: "See more",
    },

    // ─── Contact ──────────────────────────────────────────
    contact: {
      heading: "Contact Us",
      text: "Have more questions? Contact us and we'll get back to you soon!",
      fullName: "Full Name",
      phone: "Phone Number",
      email: "Email",
      message: "Your Message",
      send: "SEND",
      sending: "SENDING…",
      sent: "SENT!",
      errors: {
        fullName: "Full name is required.",
        phone: "Phone number is required.",
        email: "Email is required.",
        emailInvalid: "Email is invalid.",
        phoneInvalid: "Phone number is invalid.",
        message: "Message is required.",
        sendFailed: "Message could not be sent. Please try again or contact us on WhatsApp.",
        rateLimited: "Too many messages. Please try again in a few minutes.",
        captcha: "The security check isn't finished yet. Please wait a few seconds and try again.",
        captchaFailed: "The security check couldn't load. Please refresh the page, or contact us on WhatsApp.",
      },
    },

    // ─── Store ────────────────────────────────────────────
    store: {
      noItems: "No items match the selected filters.",
      filters: {
        category: "Category",
        brand: "Brands",
        colors: "Colors",
        price: "Price",
        all: "All",
        multiple: "Multiple",
        select: "Select",
      },
    },

    // ─── Item Page ────────────────────────────────────────
    item: {
      moreInfo: "More Info",
      returnPolicy: "Return Policy and Shipping",
      careInstructions: "Care Instructions",
      share: "Share",
      soldOut: "Sold Out",
      inCart: "In Cart",
      outOfStock:
        "This item is currently out of stock. Contact us for availability.",
    },

    // ─── Order status (account page) ─────────────────────
    orderStatus: {
      PENDING: "Pending",
      AUTHORIZED: "Authorized",
      PARTIALLY_PAID: "Partially paid",
      PAID: "Paid",
      PARTIALLY_REFUNDED: "Partially refunded",
      REFUNDED: "Refunded",
      VOIDED: "Cancelled",
      EXPIRED: "Expired",
    },

    // ─── Info Page ────────────────────────────────────────
    info: {
      articles: "Articles",
      designersHeading: "Four Enterprises Dominate the Fashion World",
      designersPlaceholder: "Click on an image to learn more",
    },

    // ─── Cookie Consent ───────────────────────────────────
    consent: {
      message:
        "We use cookies to understand how visitors use our site and to improve your experience.",
      accept: "Accept",
      decline: "Decline",
      learnMore: "Learn More",
    },

    // ─── Error Page ───────────────────────────────────────
    notFound: {
      heading: "404",
      message: "The page you are looking for does not exist.",
      cta: "Back to Home",
    },

    // ─── New-password rules (src/lib/passwordRules.js) ────
    passwordRules: {
      length: "At least 5 characters",
      uppercase: "At least one uppercase letter",
      lowercase: "At least one lowercase letter",
      number: "At least one number",
    },
  },

  // ─── Hebrew ─────────────────────────────────────────────────
  hebrew: {
    // ─── SEO meta tags (Google results, WhatsApp/Facebook previews) ─
    seo: {
      siteName: "הקונטיינר",
      locale: "he_IL",
      availableAt: "זמין בקונטיינר",
      home: {
        title: "הקונטיינר | אמנות ואופנה",
        description: "הקונטיינר — סטודיו ייחודי לאמנות קרמיקה בעבודת יד ולאופנת יוקרה אותנטית. מישראל.",
      },
      art: {
        title: "אמנות",
        description: "אמנות קרמיקה בעבודת יד — אגרטלים, כוסות, קערות, צלחות, מאפרות ועוד. כל פריט נוצר בתשוקה ובתשומת לב לפרטים.",
      },
      fashion: {
        title: "אופנה",
        description: "אופנת יוקרה אותנטית — תיקים, נעליים, חגורות, ארנקים, חולצות ועוד. פריטים חדשים ויד שנייה ממעצבים מובילים.",
      },
      info: {
        title: "מידע",
        description: "הכירו את המעצבים והמותגים שנמכרים בקונטיינר. כתבות על אמנות ואופנה.",
      },
      terms: {
        title: "תנאי שימוש",
        description: "תנאי השימוש ומדיניות הביטולים של הקונטיינר.",
      },
      privacy: {
        title: "מדיניות פרטיות",
        description: "מדיניות הפרטיות של הקונטיינר — איך אנחנו אוספים, משתמשים ומגנים על המידע שלך.",
      },
      notFound: { title: "404 — הדף לא נמצא" },
      articleNotFound: { title: "הכתבה לא נמצאה" },
    },

    // ─── Banner (top of every page) ───────────────────────
    banner: {
      freeShipping: "FREE SHIPPING",
      legit: "100% LEGIT", // kept in English, as in the original marquee
    },

    // ─── Nav ──────────────────────────────────────────────
    nav: {
      home: "בית",
      about: "אודות",
      fashion: "אופנה",
      art: "אמנות",
      info: "מידע",
      contact: "צור קשר",
    },

    // ─── Footer ───────────────────────────────────────────
    footer: {
      quickLinks: "ניווט מהיר",
      followUs: "עקבו אחרינו",
      tagline: "אמנות ואופנה",
      copyright: "הקונטיינר. כל הזכויות שמורות.",
    },

    // ─── About Section ────────────────────────────────────
    home: {
      heading: "הקונטיינר: אמנות קרמיקה בעבודת יד ואופנת יוקרה",
    },

    about: {
      heading: "קצת עלינו",
      text: "ברוכים הבאים ל׳הקונטיינר׳ המקום שבו אמנות ואופנה נפגשות.\n׳הקונטיינר׳ הוא סטודיו ייחודי לאמנות קרמיקה ופריטי מותגי יוקרה יד שניה. כאן תמצאו פריטים ייחודיים ואיכותיים שמספרים סיפור של יופי וסטייל.\n\nאני דניאל קדם, אמנית וחובבת אופנה.\nכל יצירות האמנות שלי נוצרות בעבודת יד. כל פריט הוא תוצאה של תשוקה לאמנות, תשומת לב לפרטים ואהבה לאסתטיקה.",
    },

    // ─── Featured Items ───────────────────────────────────
    featuredItems: {
      fashionHeading: "פריטי אופנה נבחרים:",
      artHeading: "פריטי אמנות נבחרים:",
      fashionText:
        "קולקציית האופנה שלנו מציעה פרטים אותנטיים חדשים ויד שניה של מעצבים מובילים.",
      artText:
        "פרטי האמנות שלנו יוצרו כולם בעבודת יד וכוללים אגרטלים, כוסות, מאפרות, צלחות ועוד.",
      buttonText: "עוד מוצרים",
    },

    // ─── Contact ──────────────────────────────────────────
    contact: {
      heading: "צרו קשר",
      text: "יש לכם שאלות נוספות? צרו איתנו קשר ונחזור אליכם בהקדם!",
      fullName: "שם מלא",
      phone: "מספר טלפון",
      email: "אימייל",
      message: "ההודעה שלך",
      send: "שלח",
      sending: "שולח…",
      sent: "ההודעה נשלחה!",
      errors: {
        fullName: "שדה שם מלא חובה.",
        phone: "שדה טלפון חובה.",
        email: "שדה אימייל חובה.",
        emailInvalid: "כתובת אימייל אינה חוקית.",
        phoneInvalid: "מספר הטלפון אינו תקין.",
        message: "שדה הודעה חובה.",
        sendFailed: "לא ניתן לשלוח את ההודעה. נסו שוב או פנו אלינו בוואטסאפ.",
        rateLimited: "נשלחו יותר מדי הודעות. נסו שוב בעוד כמה דקות.",
        captcha: "בדיקת האבטחה עוד לא הסתיימה. נא להמתין כמה שניות ולנסות שוב.",
        captchaFailed: "לא ניתן היה לטעון את בדיקת האבטחה. נא לרענן את הדף, או לפנות אלינו בוואטסאפ.",
      },
    },

    // ─── Store ────────────────────────────────────────────
    store: {
      noItems: "לא נמצאו פריטים שמתאימים לפילטרים שנבחרו.",
      filters: {
        category: "קטגוריה",
        brand: "חברה",
        colors: "צבעים",
        price: "מחיר",
        all: "הכל",
        multiple: "רבים",
        select: "בחר",
      },
    },

    // ─── Item Page ────────────────────────────────────────
    item: {
      moreInfo: "מידע נוסף",
      returnPolicy: "מדיניות החזרה ומשלוחים",
      careInstructions: "הוראות טיפול",
      share: "שיתוף",
      soldOut: "אזל המלאי",
      inCart: "בעגלה",
      outOfStock: "פריט זה אינו במלאי כרגע. צרו איתנו קשר לבדיקת זמינות.",
    },

    // ─── Order status (account page) ─────────────────────
    orderStatus: {
      PENDING: "ממתין לתשלום",
      AUTHORIZED: "מאושר",
      PARTIALLY_PAID: "שולם חלקית",
      PAID: "שולם",
      PARTIALLY_REFUNDED: "הוחזר חלקית",
      REFUNDED: "הוחזר",
      VOIDED: "בוטל",
      EXPIRED: "פג תוקף",
    },

    // ─── Info Page ────────────────────────────────────────
    info: {
      articles: "מאמרים",
      designersHeading: "ארבע חברות שולטות בעולם האופנה",
      designersPlaceholder: "לחץ על תמונה כדי ללמוד עוד",
    },

    // ─── Cookie Consent ───────────────────────────────────
    consent: {
      message:
        "אנו משתמשים בעוגיות כדי להבין כיצד המבקרים משתמשים באתר ולשפר את החוויה שלכם.",
      accept: "אישור",
      decline: "דחייה",
      learnMore: "מידע נוסף",
    },

    // ─── Error Page ───────────────────────────────────────
    notFound: {
      heading: "404",
      message: "הדף שאתם מחפשים לא קיים.",
      cta: "חזרה לדף הבית",
    },

    // ─── New-password rules (src/lib/passwordRules.js) ────
    passwordRules: {
      length: "לפחות 5 תווים",
      uppercase: "לפחות אות גדולה אחת",
      lowercase: "לפחות אות קטנה אחת",
      number: "לפחות ספרה אחת",
    },
  },
};
