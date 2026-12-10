'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Upload, RefreshCw } from 'lucide-react';

type Pixel = { x: number; y: number; r: number; g: number; b: number };

const GRID = 8; // 8x8 zoom window
const MAX_W = 320;

export default function PhotoLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [pixel, setPixel] = useState<Pixel | null>(null);
  const [zoom, setZoom] = useState<string[] | null>(null);
  const [hasImage, setHasImage] = useState(false);
  const [pendingDraw, setPendingDraw] = useState(false);
  const uploadedRef = useRef<HTMLImageElement | null>(null);

  const drawToCanvas = useCallback((img: HTMLImageElement) => {
    imgRef.current = img;
    const c = canvasRef.current;
    if (!c) {
      setPendingDraw(true);
      return;
    }
    const scale = Math.min(1, MAX_W / img.width);
    const w = Math.max(1, Math.round(img.width * scale));
    const h = Math.max(1, Math.round(img.height * scale));
    c.width = w;
    c.height = h;
    c.getContext('2d')!.drawImage(img, 0, 0, w, h);
    setPendingDraw(false);
  }, []);

  // canvas mounts only after hasImage flips true — draw any pending image then
  useEffect(() => {
    if (hasImage && pendingDraw && imgRef.current) {
      drawToCanvas(imgRef.current);
    }
  }, [hasImage, pendingDraw, drawToCanvas]);

  const loadImage = useCallback(
    (file: File) => {
      const img = new Image();
      img.onload = () => {
        setHasImage(true);
        setPendingDraw(true);
        uploadedRef.current = img;
        drawToCanvas(img);
      };
      img.onerror = () => {
        alert('تعذر فتح الصورة. جرّب صورة ثانية.');
      };
      img.src = URL.createObjectURL(file);
    },
    [drawToCanvas],
  );

  const handleTap = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current;
    if (!c) return;
    const rect = c.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * c.width);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * c.height);
    const d = c.getContext('2d')!.getImageData(x, y, 1, 1).data;
    const p: Pixel = { x, y, r: d[0], g: d[1], b: d[2] };
    setPixel(p);

    // build 8x8 grid around the tapped pixel
    const ctx = c.getContext('2d')!;
    const half = GRID / 2;
    const startX = Math.min(Math.max(0, x - half), c.width - GRID);
    const startY = Math.min(Math.max(0, y - half), c.height - GRID);
    const imgData = ctx.getImageData(
      Math.max(0, startX),
      Math.max(0, startY),
      GRID,
      GRID,
    ).data;
    const cells: string[] = [];
    for (let row = 0; row < GRID; row++) {
      const r: string[] = [];
      for (let col = 0; col < GRID; col++) {
        const i = (row * GRID + col) * 4;
        cells[row * GRID + col] = `rgb(${imgData[i]},${imgData[i + 1]},${imgData[i + 2]})`;
      }
    }
    setZoom(cells);
  };

  const to8 = (n: number) => n.toString(2).padStart(8, '0');

  const reset = () => {
    setHasImage(false);
    setPixel(null);
    setZoom(null);
  };

  return (
    <main className="mx-auto w-full max-w-2xl px-4 pb-16 pt-5">
      {!hasImage ? (
        <div className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-3xl border-2 border-dashed border-cyan-300 bg-cyan-50/60 p-8 text-center transition hover:bg-cyan-50">
          <Upload className="h-12 w-12 text-cyan-600" />
          <button
            type="button"
            onClick={() =>
              (document.getElementById('photoInput') as HTMLInputElement).click()
            }
            className="btn-big bg-cyan-600 text-white shadow-lg shadow-cyan-600/30"
          >
            <Upload className="h-5 w-5" />
            ارفع صورة
          </button>
          <span className="text-lg font-bold">
            اضغط هنا وارفع صورة من جهازك
          </span>
          <span className="text-sm text-muted-foreground">
            أي صورة تصلح — لا نرسلها لأي مكان، كل شيء يبقى في جهازك
          </span>
          <input
            id="photoInput"
            type="file"
            accept="image/*"
            className="absolute h-px w-px overflow-hidden opacity-0"
            style={{ position: 'absolute', insetInlineStart: '-9999px' }}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) loadImage(f);
              e.target.value = '';
            }}
          />
        </div>
      ) : (
        <div className="space-y-5">
          <div className="animate-fade-up rounded-2xl bg-emerald-100 p-3 text-center text-sm font-extrabold text-emerald-800">
            تم رفع الصورة بنجاح ✔
          </div>
          <div className="relative overflow-hidden rounded-3xl border-2 border-cyan-200 bg-white shadow-sm">
            <canvas
              ref={canvasRef}
              onClick={handleTap}
              className="block w-full cursor-crosshair touch-manipulation"
            />
            <button
              onClick={reset}
              className="absolute top-3 inline-end-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/90 shadow-md transition active:scale-90"
              aria-label="صورة جديدة"
            >
              <RefreshCw className="h-5 w-5 text-cyan-700" />
            </button>
          </div>

          <p className="text-center text-sm font-bold text-muted-foreground">
            ☝️ اضغط على أي نقطة في الصورة
          </p>

          {pixel && (
            <section className="animate-fade-up space-y-4">
              {/* RGB */}
              <div className="rounded-3xl border-2 bg-card p-5">
                <h2 className="mb-3 text-lg font-extrabold text-cyan-800">
                  ١. الألوان الثلاثة (RGB)
                </h2>
                <div className="flex items-center gap-3">
                  <div
                    className="h-16 w-16 shrink-0 rounded-2xl border-2 shadow-inner"
                    style={{
                      backgroundColor: `rgb(${pixel.r},${pixel.g},${pixel.b})`,
                    }}
                  />
                  <div className="flex flex-1 gap-2">
                    {(
                      [
                        ['أحمر', pixel.r, 'bg-red-500'],
                        ['أخضر', pixel.g, 'bg-green-500'],
                        ['أزرق', pixel.b, 'bg-blue-500'],
                      ] as const
                    ).map(([name, v, cls]) => (
                      <div
                        key={name}
                        className="flex-1 rounded-2xl bg-secondary/60 p-2 text-center"
                      >
                        <div className={`mx-auto mb-1 h-1.5 w-8 rounded ${cls}`} />
                        <div className="text-xs font-bold text-muted-foreground">
                          {name}
                        </div>
                        <div className="font-mono text-xl font-extrabold">{v}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Binary */}
              <div className="rounded-3xl border-2 bg-card p-5">
                <h2 className="mb-3 text-lg font-extrabold text-cyan-800">
                  ٢. كيف يشوفها الحاسوب؟ أرقام فقط: ٠ و ١
                </h2>
                {(
                  [
                    ['أحمر', to8(pixel.r)],
                    ['أخضر', to8(pixel.g)],
                    ['أزرق', to8(pixel.b)],
                  ] as const
                ).map(([name, bits]) => (
                  <div key={name} className="mb-2 flex items-center gap-2">
                    <span className="w-12 shrink-0 text-xs font-bold text-muted-foreground">
                      {name}
                    </span>
                    <span dir="ltr" className="flex flex-1 justify-center gap-1">
                      {bits.split('').map((b, i) => (
                        <span
                          key={i}
                          className={`bit-chip animate-bit-pop ${
                            b === '1'
                              ? 'border-cyan-600 bg-cyan-600 text-white'
                              : 'border-border bg-muted text-muted-foreground'
                          }`}
                          style={{ animationDelay: `${i * 40}ms` }}
                        >
                          {b}
                        </span>
                      ))}
                    </span>
                  </div>
                ))}
                <p className="mt-3 rounded-2xl bg-cyan-50 p-3 text-center text-sm leading-6 text-cyan-900">
                  كل رقم من هذول يخزن في الذاكرة كنقطة كهرباء: فيها شحنة (١) أو
                  مافيها (٠). اللون كله = ٢٤ نقطة كهربائية.
                </p>
              </div>

              {/* Pixel grid zoom */}
              <div className="rounded-3xl border-2 bg-card p-5">
                <h2 className="mb-3 text-lg font-extrabold text-cyan-800">
                  ٣. تكبير ×٨ — الصورة كلها مربعات صغيرة
                </h2>
                <div
                  dir="ltr"
                  className="mx-auto grid w-fit grid-cols-8 overflow-hidden rounded-xl border-2 border-foreground/20"
                  style={{ width: 'min(100%, 320px)', aspectRatio: '1' }}
                >
                  {zoom?.map((color, i) => (
                    <div
                      key={i}
                      style={{ backgroundColor: color }}
                      className="aspect-square"
                    />
                  ))}
                </div>
                <p className="mt-3 text-center text-sm leading-6 text-muted-foreground">
                  هذي المنطقة حول النقطة اللي ضغطتها. لو كبّرنا أي صورة بالمليان
                  تشوف نفس المربعات — اسمها "بكسلات".
                </p>
              </div>
            </section>
          )}
        </div>
      )}
    </main>
  );
}
