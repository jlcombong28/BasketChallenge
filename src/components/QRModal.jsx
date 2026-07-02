import React, { useState } from "react";
import { QrCode, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const QR_TARGET = "https://base44.training/guest";
const QR_SRC = `https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=${encodeURIComponent(
  QR_TARGET
)}&color=1e3a8a&bgcolor=ffffff`;

export default function QRModal() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed top-5 right-5 z-40 flex items-center gap-2 rounded-full bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-700 active:scale-95"
      >
        <QrCode className="h-5 w-5" />
        <span className="hidden sm:inline">Quick QR Scanner / My QR</span>
        <span className="sm:hidden">My QR</span>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm rounded-3xl border-sky-100 text-center">
          <DialogHeader>
            <DialogTitle className="text-center text-xl font-bold text-blue-900">
              My QR Code
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center gap-4 py-2">
            <div className="rounded-2xl bg-white p-4 shadow-inner ring-1 ring-sky-100">
              <img
                src={QR_SRC}
                alt="QR code to join the session"
                className="h-56 w-56"
              />
            </div>
            <p className="px-4 text-sm text-slate-500">
              Scan to join the session or show to your facilitator.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}