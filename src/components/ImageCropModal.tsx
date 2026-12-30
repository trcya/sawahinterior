"use client";

import { useEffect, useRef, useState } from "react";

interface ImageCropModalProps {
  src: string;
  open: boolean;
  onCancel: () => void;
  onApply: (webpBlob: Blob, dataUrl: string) => void;
  aspect?: number; // 1 = square (default)
  outputSize?: number; // e.g. 900px
  isEn?: boolean;
}

export function ImageCropModal({
  src,
  open,
  onCancel,
  onApply,
  aspect = 1,
  outputSize = 900,
  isEn = false,
}: ImageCropModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [natural, setNatural] = useState({ w: 1, h: 1 });
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, ox: 0, oy: 0 });

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open && !dlg.open) {
      setZoom(1);
      setRotation(0);
      setOffset({ x: 0, y: 0 });
      dlg.showModal();
    } else if (!open && dlg.open) {
      dlg.close();
    }
  }, [open, src]);

  const handleReset = () => {
    setZoom(1);
    setRotation(0);
    setOffset({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStart.current = {
      x: e.clientX,
      y: e.clientY,
      ox: offset.x,
      oy: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setOffset({
      x: dragStart.current.ox + (e.clientX - dragStart.current.x),
      y: dragStart.current.oy + (e.clientY - dragStart.current.y),
    });
  };

  const handlePointerUp = () => setDragging(false);

  const handleApply = () => {
    const img = imgRef.current;
    const stage = stageRef.current;
    if (!img || !stage) return;

    const cropSize = stage.clientWidth;
    const outW = outputSize;
    const outH = Math.round(outputSize / aspect);
    const canvas = document.createElement("canvas");
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#f3e9d7";
    ctx.fillRect(0, 0, outW, outH);

    // Match the exact visual scale inside the square crop stage
    const isTurned = rotation % 180 !== 0;
    const nw = isTurned ? natural.h : natural.w;
    const nh = isTurned ? natural.w : natural.h;
    const coverScale = Math.max(cropSize / nw, (cropSize / aspect) / nh);
    const factor = outW / cropSize;

    ctx.save();
    ctx.translate(outW / 2 + offset.x * factor, outH / 2 + offset.y * factor);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(coverScale * zoom * factor, coverScale * zoom * factor);
    ctx.drawImage(img, -natural.w / 2, -natural.h / 2, natural.w, natural.h);
    ctx.restore();

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const dataUrl = canvas.toDataURL("image/webp", 0.85);
        onApply(blob, dataUrl);
      },
      "image/webp",
      0.85
    );
  };

  // Compute CSS cover scale so image fills the square frame cleanly
  const isTurned = rotation % 180 !== 0;
  const effW = isTurned ? natural.h : natural.w;
  const effH = isTurned ? natural.w : natural.h;
  const fillWidth = effW / effH < aspect;

  return (
    <dialog
      ref={dialogRef}
      className="product-dialog crop-dialog"
      aria-labelledby="crop-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
    >
      <div className="crop-modal">
        <div className="crop-head">
          <h2 id="crop-dialog-title">
            {isEn ? "Edit Image" : "Atur Gambar"}
          </h2>
          <button
            type="button"
            className="dialog-close"
            aria-label="Close"
            onClick={onCancel}
          >
            &times;
          </button>
        </div>

        {/* Square draggable crop viewport */}
        <div className="crop-backdrop">
          <div
            ref={stageRef}
            className={`crop-stage${dragging ? " is-dragging" : ""}`}
            style={{ aspectRatio: String(aspect) }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            {src && (
              <img
                ref={imgRef}
                src={src}
                alt="Crop preview"
                draggable={false}
                onLoad={(e) => {
                  const t = e.currentTarget;
                  setNatural({
                    w: t.naturalWidth || 1,
                    h: t.naturalHeight || 1,
                  });
                }}
                style={{
                  transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) rotate(${rotation}deg) scale(${zoom})`,
                  width: fillWidth ? "100%" : "auto",
                  height: fillWidth ? "auto" : "100%",
                }}
              />
            )}
            <div className="crop-grid-guide" aria-hidden="true" />
          </div>
        </div>

        {/* Zoom slider + Rotate button (Discord-style) */}
        <div className="crop-tools">
          <span className="crop-icon-sm" aria-hidden="true">
            &#9635;
          </span>
          <input
            type="range"
            min={1}
            max={3}
            step={0.02}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            aria-label={isEn ? "Zoom image" : "Perbesar gambar"}
          />
          <span className="crop-icon-lg" aria-hidden="true">
            &#9635;
          </span>
          <button
            type="button"
            className="crop-rotate-btn"
            onClick={() => setRotation((r) => (r + 90) % 360)}
            title={isEn ? "Rotate 90°" : "Putar 90°"}
            aria-label={isEn ? "Rotate 90 degrees" : "Putar 90 derajat"}
          >
            &#8635;
          </button>
        </div>

        {/* Footer actions */}
        <div className="crop-footer">
          <button
            type="button"
            className="link-btn"
            onClick={handleReset}
          >
            Reset
          </button>
          <div className="crop-footer-right">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onCancel}
            >
              {isEn ? "Cancel" : "Batal"}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleApply}
            >
              {isEn ? "Apply" : "Terapkan"}
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
