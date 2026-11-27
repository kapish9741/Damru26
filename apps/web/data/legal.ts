import type { LegalSection } from "@/components/legal/LegalPage";
import { FEST_CONFIG, FEST_CONTACT, FEST_DATES, FEST_VENUE, LEGAL_ENTITY } from "@/lib/fest";
import { formatRupees, NON_REFUNDABLE, PASS_LIST } from "@/lib/pass";

/**
 * The text of the policy pages (/terms, /refund-policy and /privacy). Cashfree reviews these before it activates live payments,
 * so keep them in step with how passes are actually sold and refunded.
 */

export const LEGAL_UPDATED = "22 November 2026";

const CONTACT = `${FEST_CONTACT.general} or +91 90584 07811 (Monday to Saturday, 10:00 AM to 6:00 PM IST)`;
const LEGAL = `Passes are sold under the legal name ${LEGAL_ENTITY.name} (${LEGAL_ENTITY.email}, ${LEGAL_ENTITY.phone}).`;

export const TERMS: { intro: string; sections: LegalSection[] } = {
  intro: `These terms apply to ${FEST_CONFIG.domain} and to every pass bought on it for ${FEST_CONFIG.name}, the cultural festival organised by ${FEST_VENUE.name} ("we", "us") at ${FEST_VENUE.fullAddress}. ${LEGAL} By buying a pass or using this website, you agree to them.`,
  sections: [
    {
      heading: "Passes",
      paragraphs: [
        `${FEST_CONFIG.name} runs on ${FEST_DATES.formattedDatesFull}. ${PASS_LIST.map((p) => `The ${p.name} (${p.product}) costs ${formatRupees(p.price)}, admits one person for ${p.validity} and is non-refundable.`).join(" ")} A one-day pass admits you only on its own day. Every pass includes access to all fest events on the days it covers. Prices are in Indian Rupees and include all applicable taxes.`,
        "Every pass is non-refundable. Once the payment succeeds, the amount paid is not refunded, whether or not you attend, except in the payment errors listed in our Refunds and Cancellations Policy.",
        "A pass is personal and cannot be resold. Please carry a valid government or college photo ID; the name on it should match the name on your order.",
      ],
    },
    {
      heading: "Payments",
      paragraphs: [
        "Payments are processed securely by Cashfree Payments using UPI, debit and credit cards, net banking and wallets. We never see or store your card or bank details.",
        "Your pass is confirmed only once the payment succeeds. Your order ID, shown on the confirmation page and in your payment receipt, is your proof of purchase.",
        "Payments for passes are non-refundable. Please check the pass, its day and your details before paying.",
      ],
    },
    {
      heading: "Delivery of passes",
      paragraphs: [
        "Passes are digital: nothing is shipped. Your pass is confirmed on screen as soon as the payment succeeds, and Cashfree emails a payment receipt to the address you give. Show your order ID at the entry desk on the day.",
      ],
    },
    {
      heading: "Entry and conduct",
      paragraphs: [
        "Entry is subject to security checks and to the rules of the university campus. Alcohol, drugs, smoking, weapons and anything dangerous are not allowed.",
        "We may refuse entry to, or remove, anyone who breaks these rules, behaves unsafely or harasses others. The pass is not refunded.",
      ],
    },
    {
      heading: "Changes to the festival",
      paragraphs: [
        "Artists, events, timings and venues within the campus may change; a change is not a reason for a refund. If the festival as a whole is cancelled or postponed, our Refunds and Cancellations Policy explains what happens to your pass.",
      ],
    },
    {
      heading: "Photography",
      paragraphs: ["The festival is photographed and filmed. By attending, you agree that you may appear in photos and videos we use to share and promote Damru."],
    },
    {
      heading: "Liability",
      paragraphs: [
        "You attend at your own risk and are responsible for your belongings. Our liability for any claim about a pass is limited to the amount you paid for it.",
      ],
    },
    {
      heading: "Governing law",
      paragraphs: ["These terms are governed by the laws of India, and the courts at Sonipat, Haryana have jurisdiction over any dispute."],
    },
    {
      heading: "Contact",
      paragraphs: [`For any question about these terms or your pass, write to us at ${CONTACT}.`, LEGAL],
    },
  ],
};

export const REFUNDS: { intro: string; sections: LegalSection[] } = {
  intro: `Every ${FEST_CONFIG.name} pass bought on ${FEST_CONFIG.domain} is non-refundable. This policy explains what that means and the few payment errors we put right.`,
  sections: [
    {
      heading: "Passes are non-refundable",
      paragraphs: [
        `${NON_REFUNDABLE} This applies to every pass (Day 1, Day 2 and both days), with or without a coupon code.`,
        "A pass is not refunded if you cannot attend, arrive late, attend only part of the festival, are refused entry for breaking the festival's rules, or if artists, events or timings change. A one-day pass cannot be exchanged for the other day.",
      ],
    },
    {
      heading: "Cancellation by you",
      paragraphs: [
        "Passes cannot be cancelled once the payment succeeds.",
        "If you leave the payment page before paying, no order is booked and nothing is charged; unpaid orders close on their own.",
      ],
    },
    {
      heading: "Payment errors and cancellation of the festival",
      paragraphs: [
        "The only exceptions are these: if you were charged more than once for the same pass, or money left your account but no pass was booked, the extra or wrong amount is returned in full. If the festival as a whole is cancelled by us, the amount paid is returned in full. If it is postponed, your pass is valid for the new dates.",
      ],
    },
    {
      heading: "How to report a payment error",
      paragraphs: [`Write to us at ${CONTACT}, with your order ID, the name and email on the order, and the reason. We reply within 3 working days.`],
    },
    {
      heading: "How refunds are paid",
      paragraphs: [
        "Approved refunds are started within 7 working days and paid back to the original payment method through Cashfree Payments. Banks usually take a further 5 to 7 working days to show the money in your account.",
        "A payment that fails but is still deducted from your account is usually returned by your bank automatically within 5 to 7 working days. If it isn't, write to us with your order ID.",
      ],
    },
    {
      heading: "Contact",
      paragraphs: [`For anything about a payment or a refund, write to us at ${CONTACT}.`, LEGAL],
    },
  ],
};

export const PRIVACY: { intro: string; sections: LegalSection[] } = {
  intro: `This policy explains what personal information ${FEST_CONFIG.domain} collects, how it is used and who it is shared with. The website is run for ${FEST_CONFIG.name}, the cultural festival of ${FEST_VENUE.name}. ${LEGAL}`,
  sections: [
    {
      heading: "What we collect",
      paragraphs: [
        "When you buy a pass: your name, email address and mobile number, the pass you chose, any coupon code you used, and your order's payment status. Your card, UPI or bank details go straight to Cashfree Payments; we never see or store them.",
        "When you sign in with Google to get a referral code: your name, email address and whether Google has verified that email. We ask Google for nothing else (only the openid, email and profile permissions): not your contacts, files, calendar or anything in your Google account.",
        "For referral codes: your code, the passes bought with it (the buyer's name, the pass and the date) and, for cashback referrers, what you have earned from them.",
        "Basic, anonymous usage statistics through Google Analytics (pages visited, device and browser type), to help us improve the website.",
      ],
    },
    {
      heading: "How we use it",
      paragraphs: [
        "To book your pass, confirm the payment, email your pass to you, check it at the entry desk and contact you about your order or the festival.",
        "To sign you in, make your referral code, show you who used it and, for cashback referrers, work out and pay what you have earned.",
        "We do not sell, rent or trade your information, do not use it for advertising, and do not use it to train any AI or machine-learning model.",
      ],
    },
    {
      heading: "Google user data",
      paragraphs: [
        "Information we get from Google sign-in (your name and email address) is used only to sign you in and to run your referral code as described above. It is not shared with anyone except as needed to run the website (the services listed below), and is not transferred or sold to any third party. Our use of it follows the Google API Services User Data Policy, including its Limited Use requirements.",
      ],
    },
    {
      heading: "Who we share it with",
      paragraphs: [
        "Only the services that run the website for us, each for its own part: Cashfree Payments (payments), Google (sign-in, sending your pass email and analytics), Vercel (hosting and anonymous visit counts) and Neon (our database). The festival's organising, finance and entry teams see what they need to run sales, pay referrers and check passes. We share information with authorities only when the law requires it.",
      ],
    },
    {
      heading: "Cookies",
      paragraphs: [
        "We set a cookie only to keep you signed in (it holds your email and an expiry, and is signed so it can't be altered) and, during Google sign-in, a short-lived cookie that protects the sign-in from forgery. Google Analytics sets its own cookies for usage statistics.",
      ],
    },
    {
      heading: "How long we keep it",
      paragraphs: [
        "Order and payment records are kept for as long as accounting and tax rules require. Referral accounts and codes are kept until the festival's accounts are settled, then deleted on request.",
      ],
    },
    {
      heading: "Your choices",
      paragraphs: [
        `You can ask us to show you, correct or delete the information we hold about you, or to delete your referral account, by writing to ${CONTACT}. You can also remove this website's access to your Google account at any time from your Google Account's security settings (Third-party apps and services).`,
      ],
    },
    {
      heading: "Security",
      paragraphs: ["Information is sent over encrypted connections (HTTPS) and stored in access-controlled systems. Only people who need it to run the festival can see it."],
    },
    {
      heading: "Contact",
      paragraphs: [`For any question about this policy or your information, write to us at ${CONTACT}.`, LEGAL],
    },
  ],
};
