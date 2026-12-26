// Legal page text. Pre-launch drafts, to be reviewed by a Nigerian lawyer before real-money launch.
// Re-check against the legal safety rule whenever a feature, provider or cookie is added.
export type Section = { h: string; b: (string | string[])[]; table?: string[][] };
export type LegalDoc = { title: string; intro: string; sections: Section[] };
export const LEGAL_UPDATED = "26 December 2026";
export const LEGAL_EMAIL = "kindness@ikangrowthenterprise.com.ng";
export const LEGAL_PHONE = "0810 301 6096";
export const legal: Record<"privacy" | "terms" | "refunds" | "cookies" | "accessibility" | "deletion" | "contact" | "esign", LegalDoc> = {
  "privacy": {
    "title": "Privacy policy",
    "intro": "How Pay Alone handles your personal data on the Pay Alone website and demo (payalone.tech). Written to follow the Nigeria Data Protection Act 2023, with extra rights for visitors from the UK and EU (GDPR) and US states.",
    "sections": [
      {
        "h": "Who we are",
        "b": [
          "Pay Alone is a product of IKAN LABS TECHNOLOGIES LIMITED, a software company registered with the Corporate Affairs Commission of Nigeria (RC 10089712), Lagos, Nigeria. We do not hold customer money. Real payments will be carried out by licensed partners, named on this site once they are live. IKAN LABS TECHNOLOGIES LIMITED is the data controller. Contact: kindness@ikangrowthenterprise.com.ng or 0810 301 6096."
        ]
      },
      {
        "h": "The short version",
        "b": [
          [
            "We collect only what we need to run the service.",
            "Pay Alone is not a bank and never holds your money.",
            "Your PIN is never stored in plain text and never sent to an AI.",
            "We do not sell your data and we show no ads.",
            "You can ask us to delete your data at any time (see Delete my data)."
          ]
        ]
      },
      {
        "h": "What we collect and why",
        "b": [
          [
            "Name, phone number and email, if you give them: to set up your account and reply to you (contract).",
            "Payment and accounting records you create, such as payee, amount and time: to do what you ask and keep records the law requires (contract and legal obligation).",
            "What you say or type to Pay Alone or Sophie: to understand your request. Voice is turned into text; we do not keep voice recordings (contract). Microphone use needs your permission each time.",
            "Identity details (BVN or NIN) only when a payment account needs them. They are passed to the licensed partner for checking. We do not keep the full number: we keep the result, the last 4 digits and a scrambled code that stops one identity being used for two accounts (legal obligation).",
            "Approximate location worked out from your IP address: to estimate your country, limit abuse and flag possible fraud (legitimate interest). We do not collect precise GPS location.",
            "Basic device and log data, and page-view counts: to keep the service safe and working (legitimate interest)."
          ]
        ]
      },
      {
        "h": "AI",
        "b": [
          "Parts of Pay Alone use AI to understand speech and write replies. AI never approves, sends or confirms money. Only text with personal details removed is sent to cloud AI models. You are always told when you are talking to an AI."
        ]
      },
      {
        "h": "Who we share data with",
        "b": [
          [
            "Service providers that run Pay Alone: Vercel, which hosts the site and runs privacy-friendly page-view analytics (United States and other regions); Supabase, which stores demo data (database provider); ElevenLabs and Spitch, which turn text into speech for the read-aloud and demo voice (only the text to be spoken is sent); OpenAI, Groq, ElevenLabs and Spitch, which turn a short spoken answer to a payment request (such as 'pay' or 'no') into text (only that recording is sent, and we do not store it); Brevo, which sends email we write to you. If our own listening is unavailable, your browser's built-in speech recognition may be used for a spoken yes or no (in Chrome this is handled by Google under its own terms).",
            "Our licensed payment partner, when real-money services start, so it can verify you and move money you approve.",
            "Regulators, police or courts when the law requires it.",
            "We do not sell or rent personal data."
          ]
        ]
      },
      {
        "h": "Data sent outside Nigeria",
        "b": [
          "Some providers store or process data outside Nigeria. We choose providers with appropriate safeguards, as the Nigeria Data Protection Act and, where it applies, the GDPR require."
        ]
      },
      {
        "h": "How long we keep it",
        "b": [
          [
            "Payment and accounting records: at least five years, because financial records must be kept.",
            "Account details: while your account is open, then for as long as the law requires.",
            "Technical logs: up to 90 days unless needed for a fraud or security case.",
            "Demo data is example data and is deleted on request or when the demo is reset."
          ]
        ]
      },
      {
        "h": "Your rights",
        "b": [
          [
            "Nigeria (NDPA 2023): access, correction, deletion, objection, restriction, withdrawing consent, and moving your data. You may complain to the Nigeria Data Protection Commission (ndpc.gov.ng).",
            "UK and EU (GDPR): the same rights, and you may complain to your local data protection authority.",
            "California and other US states: you may ask to know, delete or correct your data. We do not sell or share personal data for advertising, and we will not treat you worse for asking.",
            "To use any right, email kindness@ikangrowthenterprise.com.ng, call 0810 301 6096 or use the Delete my data page. We reply within 30 days."
          ]
        ]
      },
      {
        "h": "Security and breaches",
        "b": [
          "We use encrypted connections, limit who can see data, and check approvals on our server. If a breach is likely to put you at risk we will tell the Nigeria Data Protection Commission within 72 hours and tell you without delay."
        ]
      },
      {
        "h": "Children",
        "b": [
          "Pay Alone is for people aged 18 and over. We do not knowingly collect data from children."
        ]
      },
      {
        "h": "Changes",
        "b": [
          "If we change this policy we will update the date below and, for important changes, tell you in the app or by message."
        ]
      },
      {
        "h": "Registration and review",
        "b": [
          "We will register with the Nigeria Data Protection Commission and appoint a data protection officer when the law requires it for our size. This policy is a pre-launch version awaiting review by a Nigerian lawyer."
        ]
      }
    ]
  },
  "terms": {
    "title": "Terms of use",
    "intro": "The rules for using the Pay Alone website and demo (payalone.tech).",
    "sections": [
      {
        "h": "1. Who we are",
        "b": [
          "Pay Alone is a product of IKAN LABS TECHNOLOGIES LIMITED, a software company registered with the Corporate Affairs Commission of Nigeria (RC 10089712), Lagos, Nigeria. We do not hold customer money. Real payments will be carried out by licensed partners, named on this site once they are live. In these terms, \"we\" means that company. Contact: kindness@ikangrowthenterprise.com.ng or 0810 301 6096. By using Pay Alone you agree to these terms."
        ]
      },
      {
        "h": "2. Pre-launch and demos",
        "b": [
          "Pay Alone has not launched yet. Pages marked demo are examples only. Demo balances, receipts and results are not real transactions. Features may change or stop."
        ]
      },
      {
        "h": "3. Pay Alone is not a bank",
        "b": [
          "Pay Alone is not a bank and is not licensed by the Central Bank of Nigeria. We never hold your money. When real-money services start, accounts and payments will be provided by a licensed partner, named in the app and on this site before you use it, under that partner's own terms."
        ]
      },
      {
        "h": "4. Who can use it",
        "b": [
          [
            "You must be 18 or older.",
            "Use your own name and details. Do not use anyone else's account.",
            "A person may help you sign up, but you alone approve payments. Never share your PIN or approval with anyone, including people who say they are from Pay Alone."
          ]
        ]
      },
      {
        "h": "5. How payments work (when live)",
        "b": [
          "You ask, Pay Alone reads back the payee and amount, and you approve. Only then is the instruction sent to the partner. AI only helps understand what you said and never approves money. The amount read back comes from the quote, not from what you said."
        ]
      },
      {
        "h": "6. Accounting and AI replies",
        "b": [
          "Pay Alone Accounting and Sophie give accounting summaries and replies produced from the records you enter. They are tools, not professional accounting, tax or legal advice. Check important figures. Sophie is an AI, not a person."
        ]
      },
      {
        "h": "7. Fees",
        "b": [
          "Any fee is shown before you approve. Demo pages are free."
        ]
      },
      {
        "h": "8. Things you must not do",
        "b": [
          [
            "Use Pay Alone for fraud, money laundering or anything illegal.",
            "Try to break, overload or scrape the service.",
            "Approve payments for someone else without their knowledge."
          ]
        ]
      },
      {
        "h": "9. Complaints and disputes",
        "b": [
          "See Refunds and disputes. Email kindness@ikangrowthenterprise.com.ng."
        ]
      },
      {
        "h": "10. When things fail",
        "b": [
          "Phones, networks, banks and partners can fail. We work to keep Pay Alone running but cannot promise it will always be available. We are responsible for our own mistakes. To the extent the law allows, we are not responsible for losses caused by partners, banks, networks, or by you sharing your PIN, and nothing here limits liability that the law does not allow us to limit."
        ]
      },
      {
        "h": "11. Our content",
        "b": [
          "Pay Alone's name, design, text and code belong to us or are used with permission. You may not copy them without asking."
        ]
      },
      {
        "h": "12. Ending your account",
        "b": [
          "You can close your account at any time by emailing kindness@ikangrowthenterprise.com.ng. We may close accounts that break these terms."
        ]
      },
      {
        "h": "13. Changes",
        "b": [
          "We may update these terms. The date below shows the latest version. Continued use after a change means you accept it."
        ]
      },
      {
        "h": "14. Agreeing electronically",
        "b": [
          "Where we ask you to tap \"I agree\", or press the key we name, that counts as your signature. See Electronic signature consent."
        ]
      },
      {
        "h": "15. Law",
        "b": [
          "These terms are governed by the laws of the Federal Republic of Nigeria. We will try to settle disputes by talking first. This pre-launch version awaits review by a Nigerian lawyer."
        ]
      }
    ]
  },
  "refunds": {
    "title": "Refunds and disputes",
    "intro": "What to do if a payment goes wrong, and how we handle complaints.",
    "sections": [
      {
        "h": "Demo areas",
        "b": [
          "Demo pages are examples only, so there is nothing to refund."
        ]
      },
      {
        "h": "Real payments (when live)",
        "b": [
          [
            "Pay Alone never holds your money, so a refund of a payment comes from the licensed partner or the person you paid, under the partner's rules.",
            "A payment you approved cannot always be reversed. Check the payee and amount we read back before you approve.",
            "If a payment failed, went to the wrong place, or you did not approve it, tell us straight away and we will pass it to the partner the same day."
          ]
        ]
      },
      {
        "h": "Paid plans and fees",
        "b": [
          "If a paid plan or fee is introduced, we will state the price and refund terms before you pay. If you were charged in error, email kindness@ikangrowthenterprise.com.ng and we will correct it."
        ]
      },
      {
        "h": "How to complain",
        "b": [
          [
            "Email kindness@ikangrowthenterprise.com.ng with what happened and the date. You can write in plain words.",
            "We confirm we received it within 2 working days and give you a reference.",
            "We investigate and tell you the outcome within 14 working days.",
            "If you are not satisfied, you can complain to our partner and then to the Central Bank of Nigeria consumer protection department, or to the Federal Competition and Consumer Protection Commission."
          ]
        ]
      },
      {
        "h": "Records",
        "b": [
          "We keep a record of every complaint."
        ]
      }
    ]
  },
  "cookies": {
    "title": "Cookie notice",
    "intro": "How payalone.tech uses cookies and similar storage.",
    "sections": [
      {
        "h": "What we use",
        "b": [
          "Only cookies and browser storage that are strictly necessary to run the service. We also store your language, voice and read-aloud choices, and small demo-state flags on your device."
        ]
      },
      {
        "h": "Cookies on this site",
        "b": [],
        "table": [
          [
            "Name",
            "Purpose",
            "Lasts"
          ],
          [
            "Demo and judge session",
            "Keeps your demo wallet or judge session working.",
            "Session or short-lived"
          ],
          [
            "Device",
            "Recognises your device so the demo wallet stays yours.",
            "Up to the demo period"
          ],
          [
            "Merchant",
            "Keeps a shop owner signed in on the shop page.",
            "Session"
          ],
          [
            "Voice key (optional)",
            "Holds a voice key you choose to paste in yourself.",
            "Session"
          ]
        ]
      },
      {
        "h": "Analytics",
        "b": [
          "We use Vercel Web Analytics to count page views. It does not use cookies and does not follow you across sites."
        ]
      },
      {
        "h": "Advertising and tracking",
        "b": [
          "We do not use advertising cookies, social media pixels or cross-site trackers."
        ]
      },
      {
        "h": "Your choices",
        "b": [
          "Because we only use strictly necessary cookies, there is no consent banner. You can clear cookies and site data in your browser at any time; you may then need to sign in again. If we add analytics or marketing cookies in future, we will ask for your consent first."
        ]
      },
      {
        "h": "Contact",
        "b": [
          "Questions: kindness@ikangrowthenterprise.com.ng."
        ]
      }
    ]
  },
  "accessibility": {
    "title": "Accessibility statement",
    "intro": "Pay Alone is built first for people who are blind, elderly or cannot read. Accessibility is our core purpose, not an extra.",
    "sections": [
      {
        "h": "Our aim",
        "b": [
          "We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.2 level AA."
        ]
      },
      {
        "h": "What we do",
        "b": [
          [
            "Pages use real headings, labels and landmarks and work with screen readers.",
            "Everything can be used from the keyboard, and the main action works with Enter or Space.",
            "Screens speak where you are and what to press next, using the app's own voice, so you do not depend on a screen reader.",
            "Text is readable at large sizes and colours keep strong contrast.",
            "Audio and voice features have text versions."
          ]
        ]
      },
      {
        "h": "Known limits",
        "b": [
          "This is a pre-launch site and we have not yet had an independent accessibility audit. Some demo and 3D visual parts may be less accessible than the rest. We are working on these."
        ]
      },
      {
        "h": "Tell us",
        "b": [
          "If you cannot use something, email kindness@ikangrowthenterprise.com.ng and say what you were trying to do. We reply within 5 working days and will offer another way to do it."
        ]
      },
      {
        "h": "Status",
        "b": [
          "Self-assessed, not independently audited."
        ]
      }
    ]
  },
  "deletion": {
    "title": "Delete my data",
    "intro": "You can ask us to delete your personal data at any time.",
    "sections": [
      {
        "h": "How to ask",
        "b": [
          [
            "Email kindness@ikangrowthenterprise.com.ng from the email address you used, or message us on WhatsApp from your registered number, with the words \"delete my data\".",
            "We may ask a simple question to check it is you.",
            "We delete or anonymise your data within 30 days and confirm by message."
          ]
        ]
      },
      {
        "h": "What we may have to keep",
        "b": [
          "Payment and accounting records the law requires us to keep, for the period the law sets, kept apart and used only for that purpose."
        ]
      },
      {
        "h": "Demo data",
        "b": [
          "Demo data is deleted on request or when the demo is reset."
        ]
      },
      {
        "h": "Other rights",
        "b": [
          "You can also ask to see, correct or move your data, or object to how we use it. Use the same email. See the Privacy policy."
        ]
      }
    ]
  },
  "contact": {
    "title": "Contact us",
    "intro": "How to reach Pay Alone.",
    "sections": [
      {
        "h": "Operator",
        "b": [
          "Pay Alone is a product of IKAN LABS TECHNOLOGIES LIMITED, a software company registered with the Corporate Affairs Commission of Nigeria (RC 10089712), Lagos, Nigeria. We do not hold customer money. Real payments will be carried out by licensed partners, named on this site once they are live."
        ]
      },
      {
        "h": "Email",
        "b": [
          "kindness@ikangrowthenterprise.com.ng. We reply within 2 working days."
        ]
      },
      {
        "h": "Phone",
        "b": [
          "0810 301 6096."
        ]
      },
      {
        "h": "What to write about",
        "b": [
          "Questions, complaints, privacy requests, accessibility problems, or a security issue."
        ]
      },
      {
        "h": "Postal address",
        "b": [
          "IKAN LABS TECHNOLOGIES LIMITED (RC 10089712), Lagos, Nigeria."
        ]
      }
    ]
  },
  "esign": {
    "title": "Electronic signature consent",
    "intro": "How agreeing by a tap or a key press works when Pay Alone asks you to accept an agreement.",
    "sections": [
      {
        "h": "Who this is with",
        "b": [
          "Pay Alone is a product of IKAN LABS TECHNOLOGIES LIMITED, a software company registered with the Corporate Affairs Commission of Nigeria (RC 10089712), Lagos, Nigeria."
        ]
      },
      {
        "h": "What counts as your signature",
        "b": [
          "When Pay Alone shows or reads you an agreement and asks you to agree, tapping \"I agree\", or pressing the key we name for agreeing, is your electronic signature. You agree that it has the same effect as signing on paper. Nigerian law, including section 93 of the Evidence Act 2011 as amended, recognises electronic signatures."
        ]
      },
      {
        "h": "What it covers",
        "b": [
          [
            "Our terms of use and any other agreement with IKAN LABS TECHNOLOGIES LIMITED that asks you to agree.",
            "The licensed partner's account agreement, when real-money services are live. That agreement is between you and the partner. We name the partner and show or read you its agreement before asking you to agree."
          ]
        ]
      },
      {
        "h": "Before you agree",
        "b": [
          [
            "Read or listen to the whole agreement. You can ask to hear it again.",
            "Agree only for yourself. Someone may read it to you, but the tap or key press must be your own choice.",
            "If you do not agree, do not tap. The service that needs the agreement will not be available to you."
          ]
        ]
      },
      {
        "h": "It does not approve payments",
        "b": [
          "Agreeing to terms never sends money. Each payment needs its own approval. Never tell anyone your PIN."
        ]
      },
      {
        "h": "Your record and copy",
        "b": [
          "When you agree to an account agreement, we record the version and the time. Ask us for a copy of anything you agreed to."
        ]
      },
      {
        "h": "Paper, and changing your mind",
        "b": [
          "You may ask for a paper copy or another way to agree; for a partner's agreement, the partner's rules apply. You can stop using electronic signature for future agreements by telling us. This does not undo agreements or payments already made."
        ]
      },
      {
        "h": "Contact",
        "b": [
          "Email kindness@ikangrowthenterprise.com.ng or call 0810 301 6096."
        ]
      }
    ]
  }
};
