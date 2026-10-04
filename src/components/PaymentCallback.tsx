import { useSearchParams, useNavigate } from 'react-router-dom';
import { Clock, Hash, Headphones, ArrowRight, SearchX } from 'lucide-react';
import PaymentSuccessful from '../screens/subscriptions/success';
import PaymentFailed from '../screens/subscriptions/failure';
// paymentHelpers.tsx lives next to the success/failure screens
import { PaymentHeader, DetailRow, formatAmount, SUPPORT_EMAIL } from '../screens/subscriptions/paymentHelpers';

/** Shown while Pesapal hasn't given a final answer yet (e.g. mobile money prompt not approved yet). */
const PaymentPending = ({ reference, amount }: { reference: string | null; amount: string | null }) => {
    const navigate = useNavigate();
    const supportHref = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
        `Payment pending${reference ? ` - ${reference}` : ''}`
    )}`;

    return (
        <div className="overflow-x-hidden min-h-screen bg-gray-50 dark:bg-[#09090b] text-gray-800 dark:text-gray-200 font-sans flex flex-col relative">
            <PaymentHeader tone="failed" onBack={() => navigate('/')} />

            <main className="flex-1 w-full max-w-2xl mx-auto px-4 sm:px-6 py-10 md:py-16 flex flex-col items-center animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="w-24 h-24 rounded-full bg-amber-50 dark:bg-amber-500/10 border-2 border-dashed border-amber-400 flex items-center justify-center mb-8">
                    <Clock className="w-10 h-10 text-amber-500" strokeWidth={2.5} />
                </div>

                <div className="text-center mb-10">
                    <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white mb-3 tracking-tight">
                        Payment Processing
                    </h2>
                    <p className="text-base text-gray-500 dark:text-gray-400 max-w-md mx-auto font-medium leading-relaxed">
                        We haven't received a final confirmation yet. If you approved the payment on your phone, your
                        subscription will activate automatically once it's confirmed. Please avoid paying again for now.
                    </p>
                </div>

                <div className="w-full bg-white dark:bg-[#121214] border border-gray-200/80 dark:border-white/5 rounded-3xl p-6 sm:p-8 mb-8 shadow-sm">
                    <div className="flex flex-col space-y-2">
                        {amount && (
                            <DetailRow icon={<Clock className="w-4 h-4" />} label="Amount">
                                UGX {formatAmount(amount)}
                            </DetailRow>
                        )}
                        <DetailRow icon={<Hash className="w-4 h-4" />} label="Reference ID" last>
                            {reference ? (
                                <span className="font-mono uppercase break-all bg-gray-100 dark:bg-white/10 px-2 py-0.5 rounded-md">
                                    {reference}
                                </span>
                            ) : (
                                'Not available'
                            )}
                        </DetailRow>
                    </div>
                </div>

                <button
                    onClick={() => navigate('/')}
                    className="w-full bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-2xl py-4 px-6 flex justify-center items-center gap-2 transition-all shadow-lg shadow-violet-600/25 active:scale-[0.98]"
                >
                    Back to home
                    <ArrowRight className="w-5 h-5" />
                </button>

                <div className="mt-8 flex justify-center items-center gap-2 text-sm text-gray-500 dark:text-gray-400 font-medium">
                    <Headphones className="w-4 h-4" />
                    <span>
                        Still waiting after a few minutes?{' '}
                        <a href={supportHref} className="text-violet-600 dark:text-violet-400 font-bold hover:underline">
                            Contact support
                        </a>
                    </span>
                </div>
            </main>
        </div>
    );
};

/** Shown when someone opens this page directly, with no payment info in the URL. */
const NoPaymentInfo = () => {
    const navigate = useNavigate();
    return (
        <div className="min-h-screen bg-gray-50 dark:bg-[#09090b] text-gray-800 dark:text-gray-200 font-sans flex flex-col">
            <PaymentHeader tone="failed" onBack={() => navigate('/')} />
            <main className="flex-1 w-full max-w-md mx-auto px-4 py-16 flex flex-col items-center text-center">
                <div className="w-20 h-20 rounded-full bg-gray-100 dark:bg-white/5 flex items-center justify-center mb-6">
                    <SearchX className="w-9 h-9 text-gray-400" />
                </div>
                <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white mb-2 tracking-tight">
                    No payment found
                </h2>
                <p className="text-gray-500 dark:text-gray-400 mb-8 font-medium">
                    This page shows the result of a payment, but there's nothing to show here.
                </p>
                <button
                    onClick={() => navigate('/subscription')}
                    className="w-full bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-2xl py-4 px-6 transition-all shadow-lg shadow-violet-600/25 active:scale-[0.98]"
                >
                    View subscription plans
                </button>
            </main>
        </div>
    );
};

const PaymentCallback = () => {
    // Query params added by the backend's /product/payment/callback redirect
    const [searchParams] = useSearchParams();

    const status = searchParams.get('status')?.trim().toUpperCase() || null;
    const reference = searchParams.get('ref');
    const paymentMethod = searchParams.get('method');
    const paymentAccount = searchParams.get('acc');
    const createdDate = searchParams.get('date'); // raw: the screens format it themselves
    const amount = searchParams.get('amount');

    // Params are read synchronously, so a missing status means this isn't a real
    // callback. Showing a spinner here would spin forever.
    if (!status) {
        return <NoPaymentInfo />;
    }

    if (status === 'COMPLETED') {
        return (
            <PaymentSuccessful
                amount={amount}
                transactionId={reference}
                status={status}
                date={createdDate}
                account={paymentAccount}
                method={paymentMethod}
            />
        );
    }

    // Not final yet: don't tell the user it failed when it may still go through
    if (status === 'PENDING' || status === 'UNKNOWN') {
        return <PaymentPending reference={reference} amount={amount} />;
    }

    // FAILED, INVALID, REVERSED, AMOUNT_MISMATCH, or anything else
    return (
        <PaymentFailed
            amount={amount}
            transactionId={reference}
            status={status}
            date={createdDate}
            account={paymentAccount}
            method={paymentMethod}
        />
    );
};

export default PaymentCallback;
