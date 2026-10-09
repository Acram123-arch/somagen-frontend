import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, CircleDot } from 'lucide-react';

// --- Company details used throughout both documents ---
const COMPANY = "LeNet Tech Labs";
const PRODUCT = "SomaGen";
const CONTACT_EMAIL = "acramkagimu@gmail.com";
const CONTACT_WHATSAPP = "+256 787 361 011";
const LAST_UPDATED = "9 October 2026";

//const HEADLINE_FONT = '"Times New Roman", Times, serif';
//const WORDMARK_FONT = 'Georgia, "Times New Roman", serif';

type Section = {
    title: string;
    paras?: string[];   // paragraphs shown before the list
    items?: string[];   // bullet list
    after?: string[];   // paragraphs shown after the list
};

// ---------------------------------------------------------------------------
// Shared layout
// ---------------------------------------------------------------------------
const LegalLayout = ({
    title,
    intro,
    sections,
    otherLabel,
    otherPath,
}: {
    title: string;
    intro: string;
    sections: Section[];
    otherLabel: string;
    otherPath: string;
}) => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-[#FAF9F5] dark:bg-[#09090b] text-gray-900 dark:text-gray-100 text-left">

            {/* Header */}
            <header className="sticky top-0 z-30 bg-[#FAF9F5]/95 dark:bg-[#09090b]/95 border-b border-black/5 dark:border-white/10 px-4 md:px-8 h-14 flex items-center justify-between">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-1 pl-2 pr-3 h-9 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/10 transition-colors focus:outline-none"
                >
                    <ChevronLeft className="w-4 h-4" />
                    Back
                </button>

                <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                    <CircleDot strokeWidth={2.5} size={22} className="text-violet-600 dark:text-violet-400" />
                    <span 
                    //style={{ fontFamily: WORDMARK_FONT }} 
                    className="font-bold text-xl tracking-tight text-gray-900 dark:text-white">
                        {PRODUCT}
                    </span>
                </Link>
            </header>

            <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10 md:py-14">

                {/* Title block */}
                <h1
                    //style={{ fontFamily: HEADLINE_FONT }}
                    className="text-4xl sm:text-5xl font-normal tracking-tight text-gray-900 dark:text-white"
                >
                    {title}
                </h1>
                <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">Last updated: {LAST_UPDATED}</p>
                <p className="mt-6 text-[16px] leading-relaxed text-gray-700 dark:text-gray-300">{intro}</p>

                {/* Table of contents */}
                <nav aria-label="Contents" className="mt-8 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#18181b] p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3">Contents</p>
                    <ol className="space-y-1.5 text-sm">
                        {sections.map((s, i) => (
                            <li key={s.title}>
                                <a
                                    href={`#section-${i + 1}`}
                                    className="text-gray-700 dark:text-gray-300 hover:text-violet-700 dark:hover:text-violet-400 underline-offset-4 hover:underline"
                                >
                                    {i + 1}. {s.title}
                                </a>
                            </li>
                        ))}
                    </ol>
                </nav>

                {/* Sections */}
                <div className="mt-10 space-y-9">
                    {sections.map((s, i) => (
                        <section key={s.title} id={`section-${i + 1}`} className="scroll-mt-20">
                            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-gray-900 dark:text-white mb-3">
                                {i + 1}. {s.title}
                            </h2>

                            {s.paras?.map((p, k) => (
                                <p key={k} className="text-[15px] sm:text-base leading-relaxed text-gray-700 dark:text-gray-300 mb-3 break-words">
                                    {p}
                                </p>
                            ))}

                            {s.items && (
                                <ul className="list-disc pl-6 space-y-2 mb-3 marker:text-gray-400">
                                    {s.items.map((it, k) => (
                                        <li key={k} className="text-[15px] sm:text-base leading-relaxed text-gray-700 dark:text-gray-300 break-words">
                                            {it}
                                        </li>
                                    ))}
                                </ul>
                            )}

                            {s.after?.map((p, k) => (
                                <p key={k} className="text-[15px] sm:text-base leading-relaxed text-gray-700 dark:text-gray-300 mb-3 break-words">
                                    {p}
                                </p>
                            ))}
                        </section>
                    ))}
                </div>

                {/* Footer */}
                <footer className="mt-14 pt-6 border-t border-black/5 dark:border-white/10 text-sm text-gray-500 dark:text-gray-400 space-y-2">
                    <p>
                        See also our{' '}
                        <Link to={otherPath} className="text-violet-700 dark:text-violet-400 underline underline-offset-2">
                            {otherLabel}
                        </Link>
                        .
                    </p>
                    <p>Powered by <span className="font-semibold text-gray-700 dark:text-gray-300">{COMPANY}</span></p>
                    <p>&copy; {new Date().getFullYear()} {COMPANY}. All rights reserved.</p>
                </footer>
            </main>
        </div>
    );
};

// ---------------------------------------------------------------------------
// TERMS OF USE
// ---------------------------------------------------------------------------
const termsSections: Section[] = [
    {
        title: "Agreement to these terms",
        paras: [
            `These Terms of Use ("Terms") are a legal agreement between you and ${COMPANY} ("we", "us", "our"), the operator of ${PRODUCT}. By creating an account or using ${PRODUCT} (the "Service"), you agree to these Terms and to our Privacy Notice.`,
            "If you do not agree, please do not use the Service.",
        ],
    },
    {
        title: "Who can use SomaGen",
        paras: [
            `${PRODUCT} is built for students and teachers. You must be at least 13 years old to use it.`,
            "If you are under 18, you may use the Service only with the permission of a parent, guardian or teacher, who is responsible for your use of it. If you are a parent or guardian and have questions about your child's account, contact us at any time.",
        ],
    },
    {
        title: "Your account",
        items: [
            "You must give accurate information when you sign up, including your name, phone number, role (student or teacher) and level of education, and keep it up to date.",
            "You sign in with your phone number and a password, or with a verification code sent by SMS. Keep your password and codes private.",
            "One account is for one person. Do not share your account or let others use it.",
            "You are responsible for everything done through your account. Tell us straight away if you think someone else has accessed it.",
        ],
    },
    {
        title: "What SomaGen does, and what it does not",
        paras: [
            `${PRODUCT} is an AI learning assistant. It explains topics, answers questions, and helps students practise and teachers prepare lessons and assessment items.`,
        ],
        items: [
            "Answers are generated by artificial intelligence and can be incomplete, outdated or wrong. Always check important information with your teacher, textbook or official syllabus.",
            "Practice questions, marking guides and lesson notes are study aids. They may not match the exact format of any examination.",
            "We do not guarantee any exam result, grade or learning outcome.",
            "SomaGen does not give professional advice (legal, medical, financial or otherwise). Do not rely on it for decisions of that kind.",
        ],
    },
    {
        title: "Acceptable use",
        paras: ["When you use the Service, you agree not to:"],
        items: [
            "break any law or help anyone else to break the law;",
            "use the Service to cheat in a way that breaks the rules of your school or an examination body;",
            "try to access accounts, systems or data that are not yours, or to disrupt, overload, probe or bypass the security of the Service;",
            "copy, scrape, resell or build a competing product from the Service or its content by automated means;",
            "submit content that is unlawful, abusive, hateful, sexually explicit, or that infringes someone else's rights;",
            "try to make the AI produce harmful content, or misuse it to harass, deceive or harm others;",
            "enter sensitive personal information such as national ID numbers, bank or mobile money details, or passwords into the chat.",
        ],
    },
    {
        title: "Your content",
        paras: [
            "You keep ownership of the questions and other content you submit (\"Your Content\"). You give us a limited licence to store, process and display Your Content, and to send it to our service providers, only as needed to run, secure and improve the Service and to answer you.",
            "You are responsible for Your Content and confirm that you have the right to submit it. You can delete your chats from the Chats page at any time.",
            "Responses created for you are provided for your own learning and teaching. Because AI output can be similar for different users, we do not promise that any response is unique.",
        ],
    },
    {
        title: "Our property",
        paras: [
            `The Service, including its software, design, text, branding and the ${PRODUCT} name and logo, belongs to ${COMPANY} or its licensors and is protected by intellectual property law. These Terms give you a personal, non-exclusive, non-transferable right to use the Service. They do not transfer any ownership to you.`,
        ],
    },
    {
        title: "Plans, payments and refunds",
        items: [
            "SomaGen has a free plan and paid plans. Current prices and durations (for example 7 days, 1 month or 3 months) are shown in the app before you pay, in Uganda shillings (UGX).",
            "Paid plans are paid in advance as a one-time payment for the period you choose. They do not renew automatically. When a plan ends, your account returns to the free plan unless you buy another one.",
            "Payments are handled by our payment provider, Pesapal, using methods such as MTN Mobile Money, Airtel Money and Visa or Mastercard. We do not see or store your card number or mobile money PIN. Pesapal's own terms apply to the payment itself.",
            "Because access starts immediately, payments are generally non-refundable. We will correct or refund a payment that was charged twice, charged by mistake, or taken without the plan being activated. Contact us with your transaction reference and we will look into it.",
            "We may change prices or plans. Changes never affect a plan you have already paid for.",
        ],
    },
    {
        title: "Third-party services and links",
        paras: [
            "The Service relies on third parties, such as Google Firebase (Firebase Authentication for sign-in and Cloud Firestore for data storage), AI model providers, Pesapal for payments, and YouTube for embedded videos. It may also link to other websites. We do not control these services and are not responsible for their content or practices.",
        ],
    },
    {
        title: "Availability and changes to the Service",
        paras: [
            "We work to keep SomaGen running, but we cannot promise it will always be available or error-free. We may add, change or remove features, or pause the Service for maintenance, at any time.",
        ],
    },
    {
        title: "Suspension and ending your account",
        paras: [
            "You can stop using the Service at any time and ask us to delete your account by contacting us.",
            "We may suspend or close an account, with or without notice, if you break these Terms, put others or the Service at risk, or if we are required to by law. If we close a paid account without good reason, we will refund the unused part of your plan.",
        ],
    },
    {
        title: "Disclaimers",
        paras: [
            `The Service is provided "as is" and "as available". To the fullest extent the law allows, ${COMPANY} does not give any warranty that the Service or its answers are accurate, complete, reliable or fit for a particular purpose, and does not warrant that the Service will be uninterrupted or free of errors.`,
        ],
    },
    {
        title: "Limit of liability",
        paras: [
            `To the fullest extent the law allows, ${COMPANY}, its directors, employees and partners are not liable for indirect, incidental or consequential loss, loss of data, or loss of grades, opportunities or profits arising from your use of the Service or reliance on its answers. Our total liability for any claim related to the Service is limited to the amount you paid us in the 3 months before the claim arose, or UGX 100,000 if you have not paid anything.`,
            "Nothing in these Terms limits any right you have under the law that cannot be limited, or liability that cannot lawfully be excluded.",
        ],
    },
    {
        title: "Your responsibility for claims",
        paras: [
            `You agree to compensate ${COMPANY} for loss or claims that arise from your breach of these Terms or your unlawful use of the Service, to the extent the law allows.`,
        ],
    },
    {
        title: "Changes to these Terms",
        paras: [
            "We may update these Terms from time to time. When we make an important change, we will tell you in the app or by another reasonable method. If you keep using the Service after the change takes effect, you accept the updated Terms.",
        ],
    },
    {
        title: "Governing law and disputes",
        paras: [
            "These Terms are governed by the laws of the Republic of Uganda. We hope to settle any problem by talking first, so please contact us before starting a claim. If we cannot resolve it, the courts of Uganda have jurisdiction.",
        ],
    },
    {
        title: "Contact us",
        paras: [
            `Questions about these Terms? Email ${CONTACT_EMAIL} or message us on WhatsApp at ${CONTACT_WHATSAPP}.`,
        ],
    },
];

// ---------------------------------------------------------------------------
// PRIVACY NOTICE
// ---------------------------------------------------------------------------
const privacySections: Section[] = [
    {
        title: "Who we are",
        paras: [
            `${PRODUCT} is an AI learning assistant operated by ${COMPANY} ("we", "us", "our"). We are the data controller for the personal data described in this notice.`,
            "We handle your personal data in line with Uganda's Data Protection and Privacy Act, 2019, and we aim to follow good privacy practice wherever you use the Service.",
        ],
    },
    {
        title: "Information we collect",
        items: [
            "Account details: your first and last name, phone number, role (student or teacher) and level of education. These are stored in our database, Google Cloud Firestore.",
            "Sign-in details: your phone number and password are handled by Firebase Authentication, Google's sign-in service. Your password is stored by Firebase in protected (hashed) form and is never visible to us in plain text. If you sign in with an SMS code, Firebase sends the code to your phone.",
            "Your chats and requests: the questions and messages you send, the answers generated for you, chat titles, and the options you choose when you ask for practice questions (such as subject, topics, difficulty and focus).",
            "Subscription and payment information: your plan, its status and expiry date, the amount paid, and a transaction reference and status from our payment provider, Pesapal. We do not receive or store your card number or mobile money PIN.",
            "Technical information: your IP address, browser and device type, operating system, language, time of access, and error logs.",
            "Messages you send to us: when you contact us by email or WhatsApp, we keep the message and our reply so we can help you.",
        ],
    },
    {
        title: "How we use your information",
        items: [
            "to create and secure your account, and to verify you with a password or an SMS code;",
            "to provide SomaGen, including answering your questions and tailoring help to your role and level of education;",
            "to process payments, activate and manage your plan, and keep payment records;",
            "to give support and send you service messages, such as payment confirmations or changes to our terms;",
            "to maintain, test and improve the quality, safety and accuracy of the Service, including reviewing how it performs;",
            "to detect and prevent fraud, abuse and security problems, and to meet our legal obligations.",
        ],
        after: ["We do not sell your personal data, and we do not show third-party advertising in SomaGen."],
    },
    {
        title: "Our legal grounds",
        paras: ["We process your personal data on one or more of these grounds:"],
        items: [
            "your consent, for example when you create an account and accept our terms;",
            "to perform our agreement with you, by providing the Service and your paid plan;",
            "our legitimate interests in running, securing and improving the Service, balanced against your rights;",
            "to comply with the law, such as tax and accounting requirements.",
        ],
        after: ["Where we rely on your consent, you can withdraw it at any time. This does not affect what we did before you withdrew it."],
    },
    {
        title: "How AI is used with your messages",
        paras: [
            "To answer you, we send your messages to third-party AI model providers that generate the responses. They process the messages on our behalf for that purpose.",
            "Please do not put sensitive information in your chats, such as national ID numbers, passwords, bank or mobile money details, or health information. AI answers can also be wrong, so check anything important.",
        ],
    },
    {
        title: "Who we share your information with",
        paras: ["We share personal data only as needed to run the Service, with:"],
        items: [
            "Google Firebase: Firebase Authentication, which manages sign-in and SMS verification, and Cloud Firestore, the database where we store your account details, chats and plan information;",
            "cloud hosting and infrastructure providers that run our servers;",
            "AI model providers, which generate answers to your messages;",
            "Pesapal, which processes payments made for paid plans;",
            "YouTube (Google), when you play an embedded video; Google may collect data under its own privacy policy;",
            "authorities, courts or advisers, where the law requires it or to protect rights, safety or property;",
            "a successor business, if we are ever merged with or taken over by another organisation, subject to this notice.",
        ],
        after: ["Our service providers may use your data only to provide their services to us, under contracts that require them to protect it."],
    },
    {
        title: "Transfers outside Uganda",
        paras: [
            "Some of our providers, including Google (Firebase Authentication and Cloud Firestore), may store or process data on servers in other countries. When we transfer personal data abroad, we do so only where the provider offers appropriate safeguards, as the Data Protection and Privacy Act requires.",
        ],
    },
    {
        title: "How long we keep your information",
        items: [
            "Account details: for as long as your account is active.",
            "Chats: until you delete them from the Chats page or delete your account.",
            "Payment records: for the period required by tax and accounting law.",
            "Support messages: for as long as needed to resolve your request and handle any follow-up.",
        ],
        after: [
            "When you ask us to delete your account, we remove your sign-in record from Firebase Authentication and delete or anonymise your data in Cloud Firestore within 30 days, except for records we are legally required to keep.",
        ],
    },
    {
        title: "Your rights",
        paras: ["You have the right to:"],
        items: [
            "ask what personal data we hold about you, and get a copy;",
            "have inaccurate or incomplete data corrected;",
            "ask us to delete your data;",
            "object to, or ask us to restrict, certain processing;",
            "withdraw your consent at any time.",
        ],
        after: [
            `To use any of these rights, email ${CONTACT_EMAIL}. We may need to confirm your identity first, and we will reply within 30 days.`,
            "If you are unhappy with how we handled your data, you can complain to Uganda's Personal Data Protection Office (PDPO) at the National Information Technology Authority (NITA-U). We would appreciate the chance to put things right first.",
        ],
    },
    {
        title: "Children and young people",
        paras: [
            `${PRODUCT} is made for students, many of whom are under 18. We ask students under 18 to use it with the permission of a parent, guardian or teacher. The Service is not for children under 13, and we do not knowingly collect their data. If you believe a child under 13 has given us personal data, contact us and we will delete it.`,
            "A parent or guardian may ask us to access, correct or delete a child's data at any time.",
        ],
    },
    {
        title: "How we protect your information",
        paras: [
            "We use reasonable technical and organisational measures to protect personal data, including encrypted connections, access controls and trusted providers. No online service can be completely secure, so please choose a strong password, keep it private and sign out on shared devices.",
            "If a data breach affects you and the law requires it, we will notify you and the authorities.",
        ],
    },
    {
        title: "Cookies and local storage",
        paras: [
            "We use your browser's local storage and similar technology to keep you signed in, remember your current chat session, and keep the app working smoothly. We do not use advertising cookies. You can clear this data in your browser settings, but you may then need to sign in again.",
        ],
    },
    {
        title: "Changes to this notice",
        paras: [
            "We may update this notice from time to time. When we make an important change, we will tell you in the app or by another reasonable method, and we will update the date at the top of this page.",
        ],
    },
    {
        title: "Contact us",
        paras: [
            `Questions or requests about your privacy? Email ${CONTACT_EMAIL} or message us on WhatsApp at ${CONTACT_WHATSAPP}.`,
            `${COMPANY}, Uganda.`,
        ],
    },
];

// ---------------------------------------------------------------------------
// Exported pages
// ---------------------------------------------------------------------------
export function TermsOfUse() {
    return (
        <LegalLayout
            title="Terms of Use"
            intro={`Please read these terms carefully. They explain the rules for using ${PRODUCT}, what you can expect from us, and what we expect from you.`}
            sections={termsSections}
            otherLabel="Privacy Notice"
            otherPath="/privacy"
        />
    );
}

export function PrivacyNotice() {
    return (
        <LegalLayout
            title="Privacy Notice"
            intro={`Your privacy matters to us. This notice explains what personal data ${PRODUCT} collects, why we collect it, who we share it with, and the choices you have.`}
            sections={privacySections}
            otherLabel="Terms of Use"
            otherPath="/terms"
        />
    );
}
