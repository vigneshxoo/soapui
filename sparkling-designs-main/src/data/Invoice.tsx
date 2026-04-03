// src/components/invoice/InvoicePDF.tsx
import React from 'react';

type InvoicePDFProps = {
  order: {
    _id: string;
    orderId: string;
    createdAt: string | Date;
    totalAmount: number;
    totalBoxes: number;
    items: Array<{
      quantity: number;
      pricePerBox: number;
      productId: {
        _id: string;
        name: string;
        image: string;
        boxPieces: number;
      };
    }>;
  };
};

const GST_PERCENT = 18;

export const InvoicePDF = ({ order }: InvoicePDFProps) => {
  const subTotal = order.totalAmount;
  const gstAmount = (subTotal * GST_PERCENT) / 100;
  const cgst = gstAmount / 2;
  const sgst = gstAmount / 2;
  const grandTotal = subTotal + gstAmount;

  const invoiceDate = new Date(order.createdAt);
  const dueDate = new Date(invoiceDate.getTime() + 30 * 24 * 60 * 60 * 1000);

  const formatCurrency = (num: number) => 
    `₹${num.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <div
      className="w-full max-w-[850px] mx-auto bg-white text-slate-800 p-8 sm:p-12 font-sans relative print:p-4 border border-emerald-400"
      style={{ WebkitPrintColorAdjust: "exact", printColorAdjust: "exact" }}
    >
      {/* --- HEADER SECTION --- */}
      <div className="flex justify-between items-start border-b-2 border-slate-100 pb-8 mb-8 border ">
        <div>
          <div className="flex items-center gap-4 mb-4">
            <img src="/logo.png" alt="Logo" className="w-16 h-16 object-contain mt-5 relative left-5 " />
            <div>
              <h1 className="text-3xl font-black text-slate-900 leading-none tracking-wider">
                POWER <span className="text-[#D11C78]">SOAPS</span>
              </h1>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mt-1">
                Premium Hygiene Solutions
              </p>
            </div>
          </div>
          <div className="text-xs text-slate-500 leading-relaxed">
            <p className="font-bold text-slate-700">Power Soaps Pvt Ltd</p>
            <p>123 Industrial Estate, Karaikkal</p>
            <p>Puducherry, India 609602</p>
            <p className="mt-1 font-semibold text-[#D11C78]">GSTIN: 33ABCDE1234F1Z5</p>
          </div>
        </div>

        <div className="text-right">
          <h2 className="text-5xl font-black text-slate-100 uppercase mb-4 leading-none">Invoice</h2>
          <div className="space-y-1">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Invoice Number</p>
            <p className="text-lg font-black text-slate-900">#{order.orderId}</p>
            <div className="flex justify-end gap-4 mt-4">
              <div className="text-right">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Date Issued</p>
                <p className="text-xs font-bold text-slate-700">
                  {invoiceDate.toLocaleDateString("en-IN", { day: '2-digit', month: 'short', year: 'numeric' })}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Due Date</p>
                <p className="text-xs font-bold text-rose-600">
                  {dueDate.toLocaleDateString("en-IN", { day: '2-digit', month: 'short', year: 'numeric' })}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* --- ADDRESS GRID --- */}
      <div className="grid grid-cols-2 gap-12 mb-10">
        <div className="space-y-2">
          <h3 className="text-[10px] font-black uppercase text-[#D11C78] tracking-widest border-b border-slate-100 pb-2">
            Billing Details
          </h3>
          <div className="pt-2">
            <p className="font-black text-slate-900 tracking-wider text-base">Test Distributor</p>
            <p className="text-sm text-slate-600">45 Retailer Market Road</p>
            <p className="text-sm text-slate-600">Puducherry - 609602</p>
            <p className="text-xs font-bold text-slate-800 mt-2">GSTIN: 33XYZAB5678C1D9</p>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100 pb-2">
            Shipping Address
          </h3>
          <div className="pt-2 text-sm text-slate-600">
            <p className="font-bold text-slate-800">Warehouse B-Block</p>
            <p>Logistics Park, Phase II</p>
            <p>Puducherry - 609602</p>
            <p className="text-xs mt-2">Contact: +91 99887 76655</p>
          </div>
        </div>
      </div>

      {/* --- ITEMS TABLE --- */}
      <div className="mb-8">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-900 text-white">
              <th className="p-4 text-[10px] font-black uppercase tracking-widest rounded-tl-lg">Description</th>
              <th className="p-4 text-[10px] font-black uppercase tracking-widest text-center">Qty</th>
              <th className="p-4 text-[10px] font-black uppercase tracking-widest text-right">Rate</th>
              <th className="p-4 text-[10px] font-black uppercase tracking-widest text-right rounded-tr-lg">Amount</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {order.items.map((item, idx) => (
              <tr key={idx} className={idx % 2 === 0 ? "bg-white" : "bg-slate-50"}>
                <td className="p-4 border-b border-slate-100">
                  <p className="font-bold text-slate-900">{item.productId.name}</p>
                  <p className="text-[10px] text-slate-400 font-medium italic">
                    Bulk Pack: {item.productId.boxPieces * item.quantity} units
                  </p>
                </td>
                <td className="p-4 border-b border-slate-100 text-center font-semibold text-slate-600">
                  {item.quantity} Boxes
                </td>
                <td className="p-4 border-b border-slate-100 text-right text-slate-600">
                  {formatCurrency(item.pricePerBox)}
                </td>
                <td className="p-4 border-b border-slate-100 text-right font-bold text-slate-900">
                  {formatCurrency(item.quantity * item.pricePerBox)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* --- SUMMARY SECTION --- */}
      <div className="flex flex-col md:flex-row justify-between gap-12">
        <div className="flex-1 space-y-6">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
            <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2">Bank Transfer Details</h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <p className="text-slate-500 font-medium">Bank Name:</p>
              <p className="font-bold text-slate-800">State Bank of India</p>
              <p className="text-slate-500 font-medium">Account Name:</p>
              <p className="font-bold text-slate-800 text-[10px]">Power Soaps Private Limited</p>
              <p className="text-slate-500 font-medium">Account No:</p>
              <p className="font-bold text-slate-800">000000123456789</p>
              <p className="text-slate-500 font-medium">IFSC Code:</p>
              <p className="font-bold text-slate-800 uppercase text-[#D11C78]">SBIN0001234</p>
            </div>
          </div>
        </div>

        <div className="w-full md:w-72">
          <div className="space-y-3 px-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500 font-medium">Subtotal</span>
              <span className="font-bold text-slate-900">{formatCurrency(subTotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500 font-medium">CGST (9%)</span>
              <span className="font-bold text-slate-900">{formatCurrency(cgst)}</span>
            </div>
            <div className="flex justify-between text-sm pb-3 border-b border-slate-200">
              <span className="text-slate-500 font-medium">SGST (9%)</span>
              <span className="font-bold text-slate-900">{formatCurrency(sgst)}</span>
            </div>
            <div className="flex justify-between items-center pt-2">
              <span className="text-sm font-black tracking-wider uppercase text-slate-900">Grand Total</span>
              <span className="text-3xl font-black text-[#D11C78] tracking-wide">
                {formatCurrency(grandTotal)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* --- FOOTER --- */}
      <div className="mt-16 pt-8 border-t border-slate-100 flex justify-between items-end">
        <div className="max-w-[60%]">
          <h5 className="text-[10px] font-black tracking-wider uppercase text-slate-900 mb-2">Notes & Terms</h5>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            1. Please include Invoice Number in bank transfer remarks. <br />
            2. Payment is due within 30 days. Late interest of 1.5% applies. <br />
            3. Goods once sold will not be taken back.
          </p>
        </div>
        <div className="text-center">
          <div className="mb-2 h-12 w-32 ml-auto bg-[url('/signature-placeholder.png')] bg-contain bg-no-repeat bg-bottom"></div>
          <div className="w-40 h-0.5 bg-slate-900 mb-1"></div>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-900">Authorized Signatory</p>
        </div>
      </div>
      
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-bl-full -z-10 opacity-50"></div>
    </div>
  );
};


