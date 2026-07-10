import React, { useState } from 'react';
import { X, CreditCard, ShoppingBag, ShieldCheck, HelpCircle, CheckCircle2, Ticket, Loader } from 'lucide-react';
import { Course } from '../types';

interface CheckoutDrawerProps {
  course: Course;
  userEmail: string;
  userName: string;
  onClose: () => void;
  onSuccess: (courseId: string) => void;
}

export default function CheckoutDrawer({ course, userEmail, userName, onClose, onSuccess }: CheckoutDrawerProps) {
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [nameOnCard, setNameOnCard] = useState(userName);
  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [appliedCode, setAppliedCode] = useState('');
  const [price, setPrice] = useState(course.price);

  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [paymentSuccessData, setPaymentSuccessData] = useState<any | null>(null);

  // Format Card Number (adds spaces every 4 digits)
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 16) value = value.slice(0, 16);
    
    const parts = [];
    for (let i = 0; i < value.length; i += 4) {
      parts.push(value.substring(i, i + 4));
    }
    setCardNumber(parts.join(' '));
  };

  // Format Expiry Date (MM/YY)
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 4) value = value.slice(0, 4);
    
    if (value.length > 2) {
      setExpiry(`${value.slice(0, 2)}/${value.slice(2)}`);
    } else {
      setExpiry(value);
    }
  };

  // Format CVC
  const handleCvcChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 4) setCvc(value);
  };

  // Apply Coupon
  const applyCoupon = () => {
    setCouponError('');
    const code = couponCode.toUpperCase().trim();
    if (code === 'LEARN50') {
      setPrice(Math.round((course.price * 0.5) * 100) / 100);
      setCouponApplied(true);
      setAppliedCode('LEARN50 (50% Off)');
    } else if (code === 'FREEAI') {
      setPrice(0);
      setCouponApplied(true);
      setAppliedCode('FREEAI (100% Off)');
    } else if (code === '') {
      setCouponError('Please enter a coupon code.');
    } else {
      setCouponError('Invalid coupon code. Try LEARN50 or FREEAI.');
    }
  };

  // Remove Coupon
  const removeCoupon = () => {
    setPrice(course.price);
    setCouponApplied(false);
    setAppliedCode('');
    setCouponCode('');
    setCouponError('');
  };

  // Get Card Type
  const getCardType = () => {
    const num = cardNumber.replace(/\D/g, '');
    if (num.startsWith('4')) return 'Visa';
    if (/^5[1-5]/.test(num)) return 'Mastercard';
    if (/^3[47]/.test(num)) return 'Amex';
    return 'Unknown';
  };

  // Handle Form Submit (Calls Server-Side payment simulation)
  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentError('');

    // Pre-validate
    const cleanCard = cardNumber.replace(/\s/g, '');
    if (price > 0 && cleanCard.length < 15) {
      setPaymentError('Please enter a valid credit card number.');
      return;
    }
    if (price > 0 && (!expiry.includes('/') || expiry.length < 5)) {
      setPaymentError('Please enter a valid expiry date (MM/YY).');
      return;
    }
    if (price > 0 && cvc.length < 3) {
      setPaymentError('Please enter a valid security code (CVC).');
      return;
    }

    setIsProcessing(true);
    setProcessingStep('Contacting secure gateway server...');

    try {
      // Step-by-step loading simulation for visual richness
      setTimeout(async () => {
        setProcessingStep('Authorizing credentials with bank network...');
        
        setTimeout(async () => {
          setProcessingStep('Finalizing transaction tokens and unlocking curriculum...');
          
          try {
            const response = await fetch('/api/payment/checkout', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                courseId: course.id,
                email: userEmail,
                cardNumber: cleanCard,
                cardExpiry: expiry,
                cardCvc: cvc,
                cardName: nameOnCard,
                coupon: couponApplied ? couponCode : undefined
              })
            });

            const data = await response.json();
            if (!response.ok) {
              throw new Error(data.error || "Transaction declined.");
            }

            setPaymentSuccessData(data);
            setIsProcessing(false);
          } catch (err: any) {
            setPaymentError(err.message || 'An error occurred during transaction authorization.');
            setIsProcessing(false);
          }
        }, 1000);
      }, 1000);

    } catch (err: any) {
      setPaymentError('Connection to payment gateway timed out.');
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/50 backdrop-blur-sm">
      <div className="h-full w-full max-w-lg bg-white shadow-2xl flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
          <div className="flex items-center space-x-2">
            <ShoppingBag className="h-5 w-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-gray-900">Secure Enrollment Checkout</h2>
          </div>
          <button 
            onClick={onClose} 
            disabled={isProcessing}
            className="rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-900 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {isProcessing ? (
          /* Processing State Visual */
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-gray-50/50">
            <div className="relative flex items-center justify-center">
              <div className="h-16 w-16 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin" />
              <ShieldCheck className="h-6 w-6 text-indigo-600 absolute animate-pulse" />
            </div>
            <h3 className="mt-6 text-lg font-bold text-gray-900">Processing Your Payment</h3>
            <p className="mt-2 text-sm text-gray-500 max-w-xs">{processingStep}</p>
            <p className="mt-4 text-[10px] text-gray-400 font-mono">Do not refresh or close this screen.</p>
          </div>
        ) : paymentSuccessData ? (
          /* Success Receipt Visual */
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 mb-4">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-extrabold text-emerald-900">Curriculum Unlocked!</h3>
              <p className="mt-1.5 text-sm text-emerald-700">Thank you, your transaction completed successfully.</p>
            </div>

            {/* Receipt Box */}
            <div className="rounded-2xl border border-gray-100 bg-gray-50/50 p-6 space-y-4">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Transaction Receipt</h4>
              <div className="space-y-2 text-xs text-gray-600 border-b border-gray-100 pb-3">
                <div className="flex justify-between">
                  <span>Product:</span>
                  <span className="font-semibold text-gray-900">{course.title}</span>
                </div>
                <div className="flex justify-between">
                  <span>Transaction ID:</span>
                  <span className="font-mono">{paymentSuccessData.transactionId}</span>
                </div>
                <div className="flex justify-between">
                  <span>Authorized Date:</span>
                  <span>{new Date(paymentSuccessData.date).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Receiver Account:</span>
                  <span>{paymentSuccessData.receiptEmail}</span>
                </div>
              </div>
              <div className="flex justify-between items-center text-sm font-bold text-gray-900">
                <span>Total Amount Charged:</span>
                <span className="text-indigo-600 text-lg">${paymentSuccessData.amountPaid.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={() => {
                onSuccess(course.id);
                onClose();
              }}
              className="w-full rounded-2xl bg-indigo-600 hover:bg-indigo-700 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-100 transition-all text-center cursor-pointer"
            >
              Access Course Content Now
            </button>
          </div>
        ) : (
          /* Payment Form Screen */
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            
            {/* Simple Product Mini Card */}
            <div className="flex items-start space-x-4 rounded-xl border border-gray-100 bg-gray-50/50 p-4">
              <img 
                src={course.imageUrl} 
                alt={course.title} 
                className="h-16 w-24 object-cover rounded-lg border border-gray-100"
                referrerPolicy="no-referrer"
              />
              <div className="flex-1">
                <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[9px] font-bold text-indigo-600 uppercase tracking-wider">
                  {course.category}
                </span>
                <h3 className="mt-1 text-sm font-bold text-gray-900 leading-snug line-clamp-2">{course.title}</h3>
                <p className="text-xs text-gray-500 font-medium">Instructor: {course.instructor}</p>
              </div>
            </div>

            <form onSubmit={handlePay} className="space-y-4">
              
              {/* Payment Details */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Secure Payment Options</h4>
                
                {/* Name on Card */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Cardholder Name</label>
                  <input
                    type="text"
                    value={nameOnCard}
                    onChange={(e) => setNameOnCard(e.target.value)}
                    required
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    placeholder="Jane Doe"
                  />
                </div>

                {/* Card Number */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Card Number</label>
                  <div className="relative flex items-center">
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={handleCardNumberChange}
                      required
                      className="w-full rounded-xl border border-gray-200 pl-10 pr-12 py-2.5 text-sm font-mono focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      placeholder="4000 1234 5678 9010"
                    />
                    <CreditCard className="h-4 w-4 text-gray-400 absolute left-3.5" />
                    {cardNumber.length > 0 && (
                      <span className="text-[9px] font-bold text-indigo-600 border border-indigo-100 bg-indigo-50 px-1.5 py-0.5 rounded absolute right-3 font-sans">
                        {getCardType()}
                      </span>
                    )}
                  </div>
                </div>

                {/* Expiry & CVC Row */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Expiration Date</label>
                    <input
                      type="text"
                      value={expiry}
                      onChange={handleExpiryChange}
                      required
                      placeholder="MM/YY"
                      className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm font-mono focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Security Code (CVC)</label>
                    <input
                      type="text"
                      value={cvc}
                      onChange={handleCvcChange}
                      required
                      placeholder="123"
                      className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm font-mono focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-center"
                    />
                  </div>
                </div>
              </div>

              {/* Coupon / Promo Code */}
              <div className="pt-3 border-t border-gray-100">
                <label className="block text-xs font-medium text-gray-600 mb-1">Promo Coupon Code</label>
                {couponApplied ? (
                  <div className="flex items-center justify-between rounded-xl bg-indigo-50 border border-indigo-100 px-3.5 py-2">
                    <div className="flex items-center space-x-2 text-indigo-700 text-xs font-semibold">
                      <Ticket className="h-3.5 w-3.5" />
                      <span>{appliedCode}</span>
                    </div>
                    <button 
                      type="button" 
                      onClick={removeCoupon} 
                      className="text-xs font-medium text-indigo-600 hover:text-indigo-800"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="LEARN50, FREEAI"
                      className="flex-1 rounded-xl border border-gray-200 px-3.5 py-2 text-xs focus:border-indigo-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={applyCoupon}
                      className="rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 px-4 py-2 text-xs font-bold text-gray-700 cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                )}
                {couponError && <p className="text-[10px] text-rose-500 mt-1 font-medium">{couponError}</p>}
                {!couponApplied && (
                  <p className="text-[10px] text-gray-400 mt-1">Hint: Try using coupon <strong>LEARN50</strong> (50% Off) or <strong>FREEAI</strong> (100% Off).</p>
                )}
              </div>

              {/* Pricing Totals */}
              <div className="rounded-xl border border-gray-100 bg-gray-50/50 p-4 space-y-2.5 text-xs text-gray-600 pt-3">
                <div className="flex justify-between">
                  <span>Regular Price:</span>
                  <span>${course.price.toFixed(2)}</span>
                </div>
                {couponApplied && (
                  <div className="flex justify-between text-indigo-600 font-medium">
                    <span>Coupon Discount:</span>
                    <span>-${(course.price - price).toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-extrabold text-gray-900 border-t border-gray-200 pt-2.5">
                  <span>Amount Due:</span>
                  <span className="text-indigo-600">${price.toFixed(2)}</span>
                </div>
              </div>

              {paymentError && (
                <div className="rounded-lg bg-rose-50 border border-rose-100 p-3.5 text-xs text-rose-600">
                  {paymentError}
                </div>
              )}

              {/* Actions */}
              <button
                type="submit"
                className="w-full rounded-2xl bg-indigo-600 hover:bg-indigo-700 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-100 transition-all text-center flex items-center justify-center space-x-2 cursor-pointer"
              >
                <span>Authorize & Pay ${price.toFixed(2)}</span>
              </button>

              <div className="flex items-center justify-center space-x-1 text-[10px] text-gray-400">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                <span>256-Bit SSL Encryption Payment Terminal</span>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
