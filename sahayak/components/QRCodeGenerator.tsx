
import React from 'react';

interface QRCodeGeneratorProps {
  amount: number;
}

const QRCodeGenerator: React.FC<QRCodeGeneratorProps> = ({ amount }) => {
  // In a real app, this would be a dynamic UPI QR like upi://pay?pa=...
  // We'll use a placeholder image for the MVP.
  return (
    <div className="flex flex-col items-center p-4 bg-slate-50 rounded-2xl border-2 border-slate-200">
      <div className="bg-white p-4 rounded-xl shadow-inner mb-4">
        <img 
          src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=sahayak@upi&am=${amount}&cu=INR&tn=SahayakCommission`}
          alt="Payment QR"
          className="w-48 h-48"
        />
      </div>
      <div className="flex items-center gap-2 text-slate-600 font-bold">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
        <span className="text-sm">Secure UPI Payment</span>
      </div>
      <div className="mt-2 text-xs text-slate-400 font-medium">UPI ID: sahayak@upi</div>
    </div>
  );
};

export default QRCodeGenerator;
