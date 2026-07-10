import React from 'react';
import { Award, Printer, Download, Share2, ShieldCheck, X } from 'lucide-react';
import { Certificate } from '../types';

interface CertificateModalProps {
  certificate: Certificate;
  onClose: () => void;
}

export default function CertificateModal({ certificate, onClose }: CertificateModalProps) {
  
  const handlePrint = () => {
    // Elegant printing strategy. We can open the print window of the browser.
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col my-8">
        
        {/* Controls Bar */}
        <div className="flex items-center justify-between bg-gray-50 border-b border-gray-100 px-6 py-4 no-print">
          <div className="flex items-center space-x-2 text-indigo-600">
            <Award className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Credential Registered</span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="flex items-center space-x-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 px-3 py-1.5 text-xs font-semibold text-gray-700 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print Diploma</span>
            </button>
            <button
              onClick={onClose}
              className="rounded-full p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-900 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Certificate Layout Page */}
        <div className="p-8 md:p-12 bg-stone-50 flex-1 flex flex-col justify-center print:p-0 print:bg-white" id="certificate-print-area">
          <div className="border-4 border-amber-600 p-2 rounded bg-white">
            <div className="border-2 border-amber-200 p-8 md:p-12 rounded-sm text-center relative space-y-6">
              
              {/* Gold Ornament Background Details */}
              <div className="absolute top-4 left-4 h-8 w-8 border-t-2 border-l-2 border-amber-400/50" />
              <div className="absolute top-4 right-4 h-8 w-8 border-t-2 border-r-2 border-amber-400/50" />
              <div className="absolute bottom-4 left-4 h-8 w-8 border-b-2 border-l-2 border-amber-400/50" />
              <div className="absolute bottom-4 right-4 h-8 w-8 border-b-2 border-r-2 border-amber-400/50" />

              {/* Title Header */}
              <div className="space-y-1.5">
                <p className="text-[10px] font-mono tracking-widest text-amber-600 uppercase font-bold">E-Academy Global Credentials</p>
                <h1 className="font-serif text-3xl md:text-4xl text-gray-900 font-extrabold italic tracking-tight">
                  Certificate of Completion
                </h1>
              </div>

              {/* Presentation Text */}
              <p className="text-xs text-gray-500 italic max-w-md mx-auto">
                This official credential is proudly awarded to recognize the successful mastery of advanced modules, quizzes, and practical code curriculum.
              </p>

              {/* Student Name */}
              <div className="py-2">
                <h2 className="text-2xl md:text-3xl font-extrabold text-amber-900 border-b-2 border-amber-100 max-w-md mx-auto pb-1 leading-none tracking-tight font-serif">
                  {certificate.userName}
                </h2>
                <p className="text-[10px] text-gray-400 uppercase tracking-widest mt-1.5 font-medium">For exemplary achievement in</p>
              </div>

              {/* Course Title */}
              <div>
                <h3 className="text-base md:text-lg font-bold text-gray-900 tracking-tight max-w-lg mx-auto">
                  {certificate.courseTitle}
                </h3>
                <p className="text-[10px] text-gray-400 uppercase tracking-widest mt-1 font-medium">An intensive, structured study program</p>
              </div>

              {/* Metadata columns */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-amber-100 max-w-xl mx-auto text-left text-[10px] text-gray-500">
                
                {/* Left: Issue Date */}
                <div className="flex flex-col justify-end space-y-1">
                  <span className="font-bold text-gray-400 uppercase tracking-wider text-[9px]">Date Issued</span>
                  <span className="font-semibold text-gray-800">{certificate.issueDate}</span>
                </div>

                {/* Center: Gold Seal Icon */}
                <div className="flex flex-col items-center justify-center">
                  <div className="h-14 w-14 rounded-full bg-amber-50 border-2 border-amber-500 flex items-center justify-center text-amber-600 shadow-inner">
                    <Award className="h-7 w-7 fill-amber-100" />
                  </div>
                </div>

                {/* Right: Signature */}
                <div className="flex flex-col justify-end text-right space-y-1">
                  <span className="font-bold text-gray-400 uppercase tracking-wider text-[9px]">Instructor Signature</span>
                  <span className="font-serif italic text-sm text-gray-900 font-bold leading-none">{certificate.instructor.split(',')[0]}</span>
                  <span className="text-[8px] text-gray-400 truncate">{certificate.instructor.split(',')[1]}</span>
                </div>

              </div>

              {/* Verification Serial Footer */}
              <div className="pt-4 flex flex-col sm:flex-row justify-between items-center text-[8px] text-gray-400 font-mono max-w-xl mx-auto border-t border-gray-50 gap-2">
                <div className="flex items-center space-x-1">
                  <ShieldCheck className="h-3 w-3 text-emerald-500" />
                  <span>Verified Security ID: {certificate.id}</span>
                </div>
                <span>Official Serial Code: {certificate.serialNumber}</span>
              </div>

            </div>
          </div>
        </div>

      </div>

      {/* Styled Printable Styles for print popup only */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #certificate-print-area, #certificate-print-area * {
            visibility: visible;
          }
          #certificate-print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            height: auto;
            background: white;
            padding: 0;
            margin: 0;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
