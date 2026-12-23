import React, { useState, useRef, useEffect, useCallback } from 'react';
import jsQR from 'jsqr';
import { Camera, CameraOff, Scan, Upload } from 'lucide-react';
import { useLabPulse } from '../../context/LabPulseContext';
import type { HardwareLoan, LabBooking } from '../../types';
import { sounds } from '../../utils/audio';

type PassDetails =
  | { type: 'booking'; data: LabBooking }
  | { type: 'loan'; data: HardwareLoan };

type ScanOutcome = {
  code: string;
  message: string;
  timestamp: string;
} & (
  | { status: 'success'; pass: PassDetails }
  | { status: 'failed' }
);

const passedInspection = {
  chassisIntact: true,
  accessoriesIncluded: true,
  powersOnWithoutError: true,
};

const scanTime = () => new Date().toLocaleTimeString([], {
  hour: '2-digit', minute: '2-digit', second: '2-digit',
});

export const OfficerScanStation: React.FC = () => {
  const { bookings, loans, checkInBooking, checkOutBooking, verifyAndIssueLoan, processReturn } = useLabPulse();

  const [inputToken, setInputToken] = useState('');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanOutcome, setScanOutcome] = useState<ScanOutcome | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animFrameId = useRef<number | null>(null);
  const lastScannedTime = useRef(0);
  const scanInProgress = useRef(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const processDecodedCode = useCallback(async (rawCode: string, fromCamera = false) => {
    const now = Date.now();
    if (scanInProgress.current || (fromCamera && now - lastScannedTime.current < 2000)) return;
    lastScannedTime.current = now;

    const trimmed = rawCode.trim();
    const match = trimmed.match(/LP-[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*/i);
    const code = (match ? match[0] : trimmed).toUpperCase();
    const departure = code.endsWith('-OUT');
    const token = departure ? code.slice(0, -4) : code;
    const timestamp = scanTime();
    setInputToken(code);

    const fail = (message: string) => {
      sounds.playErrorBuzzer();
      setScanOutcome({ status: 'failed', code, message, timestamp });
    };
    const succeed = (message: string, pass: PassDetails) => {
      sounds.playSuccessChime();
      setScanOutcome({ status: 'success', code, message, timestamp, pass });
    };

    const booking = bookings.find((b) => b.tokenCode.toUpperCase() === token);
    if (booking) {
      if (booking.status === 'Completed') {
        succeed('This session is already complete.', { type: 'booking', data: booking });
        return;
      }

      if (booking.status === 'Active' && !departure) {
        fail('Already checked in. Scan the checkout pass to end this session.');
        return;
      }
      const result = departure ? checkOutBooking(token) : checkInBooking(token);
      if (!result.success || !result.booking) {
        fail(result.message);
        return;
      }

      succeed(result.message, { type: 'booking', data: result.booking });
      return;
    }

    const loan = loans.find((l) => l.tokenCode.toUpperCase() === token);
    if (!loan) {
      fail('No booking or loan matches this pass.');
      return;
    }
    if (loan.status === 'Returned') {
      succeed('This equipment has already been returned.', { type: 'loan', data: loan });
      return;
    }
    if (loan.status === 'Approved / Awaiting Pickup' && !departure) {
      scanInProgress.current = true;
      try {
        const result = await verifyAndIssueLoan(token, passedInspection, 'Officer pickup scan');
        if (result.success) succeed(result.message, { type: 'loan', data: { ...loan, status: 'Active / Issued' } });
        else fail(result.message);
      } finally {
        scanInProgress.current = false;
      }
      return;
    }
    if (loan.status === 'Active / Issued' || loan.status === 'Overdue') {
      if (!departure) {
        fail('Already issued. Scan the return pass to restock this equipment.');
        return;
      }
      scanInProgress.current = true;
      try {
        const result = await processReturn(token, 'Excellent', passedInspection);
        if (result.success) succeed(result.message, { type: 'loan', data: { ...loan, status: 'Returned' } });
        else fail(result.message);
      } finally {
        scanInProgress.current = false;
      }
      return;
    }
    fail(`This loan cannot be processed (status: ${loan.status}).`);
  }, [bookings, loans, checkInBooking, checkOutBooking, verifyAndIssueLoan, processReturn]);

  // Frame processing loop with jsQR
  const tick = useCallback(() => {
    if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (canvas) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'dontInvert'
          });

          if (code && code.data) {
            processDecodedCode(code.data, true);
          }
        }
      }
    }
    if (isScanning) {
      animFrameId.current = requestAnimationFrame(tick);
    }
  }, [isScanning, processDecodedCode]);

  useEffect(() => {
    if (isScanning) {
      animFrameId.current = requestAnimationFrame(tick);
    } else {
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
    }
    return () => {
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
    };
  }, [isScanning, tick]);

  // Start real camera stream
  const startCamera = async () => {
    setCameraError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('Camera API is not supported in this browser environment.');
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', 'true');
        await videoRef.current.play();
      }

      setIsCameraActive(true);
      setIsScanning(true);
    } catch (err: any) {
      console.error('Camera access error:', err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setCameraError('Camera access was denied. Please allow camera permissions in your browser bar.');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setCameraError('No video camera hardware detected on this device.');
      } else {
        setCameraError(`Unable to start camera: ${err.message || 'Check camera permissions.'}`);
      }
      setIsCameraActive(false);
      setIsScanning(false);
    }
  };

  // Stop camera stream
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (animFrameId.current) {
      cancelAnimationFrame(animFrameId.current);
    }
    setIsCameraActive(false);
    setIsScanning(false);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    const showUnreadableImage = () => {
      sounds.playErrorBuzzer();
      setScanOutcome({
        status: 'failed',
        code: 'UNREADABLE',
        message: 'No QR code found. Try a clear image of the full code.',
        timestamp: scanTime(),
      });
    };

    const reader = new FileReader();
    reader.onerror = showUnreadableImage;
    reader.onload = () => {
      const img = new Image();
      img.onerror = showUnreadableImage;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          showUnreadableImage();
          return;
        }

        ctx.drawImage(img, 0, 0);
        const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(pixels.data, pixels.width, pixels.height);
        if (code?.data) processDecodedCode(code.data);
        else showUnreadableImage();
      };
      if (typeof reader.result === 'string') img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const pass = scanOutcome?.status === 'success' ? scanOutcome.pass : null;
  const subject = pass?.type === 'booking' ? pass.data.roomName : pass?.data.hardwareName;
  const period = pass?.type === 'booking'
    ? `${pass.data.date} · ${pass.data.slot}`
    : pass && `${pass.data.requestDate} to ${pass.data.dueDate}`;

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <h1 className="text-xl font-semibold tracking-tight">Scanner station</h1>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <section className="dashboard-panel" aria-labelledby="scanner-heading">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 id="scanner-heading" className="!mb-0">Scanner</h2>
            {isCameraActive && <span className="dashboard-status">Camera on</span>}
          </div>

          <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-xl bg-slate-950 text-slate-300">
            <video
              ref={videoRef}
              className={`size-full object-cover ${isCameraActive ? 'block' : 'hidden'}`}
              playsInline
              muted
              aria-label="QR camera preview"
            />
            <canvas ref={canvasRef} hidden />
            {isCameraActive ? (
              <div aria-hidden="true" className="pointer-events-none absolute aspect-square w-1/3 rounded-xl border-2 border-white/75" />
            ) : (
              <div className="flex flex-col items-center gap-2 text-sm">
                <Scan aria-hidden="true" className="pulse-icon size-6" />
                <span>Camera off</span>
              </div>
            )}
          </div>

          {cameraError && (
            <p role="alert" className="mt-3 rounded-lg bg-rose-50 p-3 text-rose-900">{cameraError}</p>
          )}

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={isCameraActive ? stopCamera : startCamera}
              className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-slate-900 px-3 text-sm font-semibold whitespace-nowrap text-white"
            >
              {isCameraActive
                ? <CameraOff aria-hidden="true" className="pulse-icon size-4" />
                : <Camera aria-hidden="true" className="pulse-icon size-4" />}
              {isCameraActive ? 'Stop camera' : 'Start camera'}
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-slate-100 px-3 text-sm font-semibold whitespace-nowrap text-slate-900"
            >
              <Upload aria-hidden="true" className="pulse-icon size-4" />
              Upload QR image
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handleImageUpload} />
          </div>

          <form
            className="mt-4 space-y-2 border-t border-slate-100 pt-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (inputToken.trim()) processDecodedCode(inputToken);
            }}
          >
            <label htmlFor="scanner-pass-code" className="block text-sm font-medium">Pass code</label>
            <div className="flex gap-2">
              <input
                id="scanner-pass-code"
                type="text"
                placeholder="LP-7842"
                autoComplete="off"
                spellCheck={false}
                value={inputToken}
                onChange={(e) => setInputToken(e.target.value)}
                className="min-h-10 min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm"
              />
              <button
                type="submit"
                disabled={!inputToken.trim()}
                className="rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white disabled:opacity-45"
              >
                Verify
              </button>
            </div>
          </form>
        </section>

        <section className="dashboard-panel flex min-h-56 flex-col" aria-labelledby="scan-result-heading">
          <div className="mb-4 flex min-h-8 items-center justify-between gap-2">
            <h2 id="scan-result-heading" className="!mb-0">Scan result</h2>
            {scanOutcome && (
              <button
                type="button"
                onClick={() => setScanOutcome(null)}
                className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700"
              >
                Clear result
              </button>
            )}
          </div>

          <div role="status" aria-atomic="true" className={!scanOutcome ? 'flex flex-1 flex-col' : undefined}>
            {!scanOutcome ? (
              <div className="flex flex-1 items-center justify-center rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-600">
                No pass scanned yet
              </div>
            ) : (
              <div className={`rounded-xl p-4 ${scanOutcome.status === 'success' ? 'bg-emerald-50 text-emerald-950' : 'bg-rose-50 text-rose-950'}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="text-sm">{scanOutcome.status === 'success' ? 'Scan successful' : 'Scan failed'}</strong>
                  <span className="text-xs tabular-nums">{scanOutcome.timestamp}</span>
                </div>
                <p className="mt-1 break-words">{scanOutcome.message}</p>
                <p className="mt-2 break-all font-mono">{scanOutcome.code}</p>
              </div>
            )}
          </div>

          {pass && (
            <div className="mt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold">{subject}</h3>
                <span className="dashboard-status">{pass.data.status}</span>
              </div>
              <dl className="mt-3 grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-slate-500">Requester</dt>
                  <dd>{pass.data.userName} · {pass.data.userMatric}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">{pass.type === 'booking' ? 'Booking slot' : 'Loan period'}</dt>
                  <dd>{period}</dd>
                </div>
                {pass.type === 'booking' ? (
                  <>
                    <div><dt className="text-slate-500">Check-in</dt><dd>{pass.data.checkInTime || '—'}</dd></div>
                    <div><dt className="text-slate-500">Check-out</dt><dd>{pass.data.checkOutTime || '—'}</dd></div>
                  </>
                ) : (
                  <div><dt className="text-slate-500">Asset tag</dt><dd>{pass.data.hardwareTag}</dd></div>
                )}
              </dl>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
