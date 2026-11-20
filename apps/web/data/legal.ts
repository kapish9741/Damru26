import type { LegalSection } from "@/components/legal/LegalPage";
import { FEST_CONFIG, FEST_DATES, FEST_VENUE } from "@/lib/fest";
import { formatRupees, PASS_LIST } from "@/lib/pass";

/**
 * The text of the policy pages (/terms and /refund-policy). Cashfree reviews these before it activates live payments,
 * so keep them in step with how passes are actually sold and refunded.
 */

export const LEGAL_UPDATED = "12 November 2026";

const CONTACT = "damru@rishihood.edu.in or +91 90584 07811 (Monday to Saturday, 10:00 AM to 6:00 PM IST)";

export const TERMS: { intro: string; sections: LegalSection[] } = {
  intro: `These terms apply to ${FEST_CONFIG.domain} and to every pass bought on it for ${FEST_CONFIG.name}, the cultural festival organised by ${FEST_VENUE.name} ("we", "us") at ${FEST_VENUE.fullAddress}. By buying a pass or using this website, you agree to them.`,
  sections: [
    {
      heading: "Passes",
      paragraphs: [
        `${FEST_CONFIG.name} runs on ${FEST_DATES.formattedDatesFull}. ${PASS_LIST.map((p) => `The ${p.name} (${p.product}) costs ${formatRupees(p.price)} and admits one person for ${p.validity}.`).join(" ")} A one-day pass admits you only on its own day. Every pass includes access to all fest events on the days it covers. Prices are in Indian Rupees and include all applicable taxes.`,
        "A pass is personal and cannot be resold. Please carry a valid government or college photo ID; the name on it should match the name on your order.",
      ],
    },
    {
      heading: "Payments",
      paragraphs: [
        "Payments are processed securely by Cashfree Payments using UPI, debit and credit cards, net banking and wallets. We never see or store your card or bank details.",
        "Your pass is confirmed only once the payment succeeds. Your order ID, shown on the confirmation page and in your payment receipt, is your proof of purchase.",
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
        "We may refuse entry to, or remove, anyone who breaks these rules, behaves unsafely or harasses others, without a refund.",
      ],
    },
    {
      heading: "Changes to the festival",
      paragraphs: [
        "Artists, events, timings and venues within the campus may change. If the festival as a whole is cancelled or postponed, our Refunds and Cancellations Policy explains what happens to your pass.",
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
      paragraphs: [`For any question about these terms or your pass, write to us at ${CONTACT}.`],
    },
  ],
};

export const REFUNDS: { intro: string; sections: LegalSection[] } = {
  intro: `This policy explains when a ${FEST_CONFIG.name} pass bought on ${FEST_CONFIG.domain} can be cancelled or refunded.`,
  sections: [
    {
      heading: "Cancellation by you",
      paragraphs: [
        "Passes cannot be cancelled once the payment succeeds, and are not refunded if you are unable to attend.",
        "If you leave the payment page before paying, no order is booked and nothing is charged; unpaid orders close on their own.",
      ],
    },
    {
      heading: "When we refund",
      paragraphs: [
        "You will receive a full refund if: the festival is cancelled; the festival is postponed and you cannot attend the new dates (write to us within 7 days of the new dates being announced); you were charged more than once for the same pass; or money left your account but no pass was booked.",
      ],
    },
    {
      heading: "How to ask for a refund",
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
      paragraphs: [`For anything about a payment or a refund, write to us at ${CONTACT}.`],
    },
  ],
};
