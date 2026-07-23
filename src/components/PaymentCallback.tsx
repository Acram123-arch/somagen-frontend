import { useSearchParams } from 'react-router-dom';
import PaymentSuccessful from '../screens/subscriptions/success'
import PaymentFailed from '../screens/subscriptions/failure';

const PaymentCallback = () => {
    // Grab the query parameters from the URL
    const [searchParams] = useSearchParams();
    
    // e.g., ?status=COMPLETED&ref=abc-123
    const status = searchParams.get('status');
    const reference = searchParams.get('ref');
    const paymentMethod = searchParams.get('method')
    const payment_account = searchParams.get('acc')
    const created_date = searchParams.get('date')
    const amount = searchParams.get('amount')

    let displayDate = created_date;
    if (created_date) {
        const dateObj = new Date(created_date);
        // Ensure it's a valid date before formatting
        if (!isNaN(dateObj.getTime())) {
            displayDate = dateObj.toLocaleString('en-US',{
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
            });
        }
    }
    // If you want to show a generic loading state while reading params
    if (!status) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-[#09090b]">
                <div className="w-8 h-8 border-4 border-violet-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    // Route to the correct UI based on the Pesapal status
    if (status === 'COMPLETED') {
        // Pass the reference down so you can display it on the receipt
        return <PaymentSuccessful amount={amount} transactionId={reference} status={status} date={displayDate} account={payment_account} method={paymentMethod}/>;
    } else {
        // Handles 'FAILED', 'INVALID', 'CANCELLED', or anything else
        return <PaymentFailed amount={amount} transactionId={reference} status={status} date={displayDate} account={payment_account} method={paymentMethod}/>;
    }
};

export default PaymentCallback;