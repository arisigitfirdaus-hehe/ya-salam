import qrcode from "qrcode-generator";

export default function OrderQrCode({ value, className = "" }) {
  const text = String(value || "").trim();
  if (!text || text === "-") return null;

  const qr = qrcode(0, "M");
  qr.addData(text);
  qr.make();
  const count = qr.getModuleCount();
  let path = "";
  for (let row = 0; row < count; row += 1) {
    for (let col = 0; col < count; col += 1) {
      if (qr.isDark(row, col)) path += `M${col} ${row}h1v1h-1z`;
    }
  }

  return (
    <svg
      className={className}
      viewBox={`-4 -4 ${count + 8} ${count + 8}`}
      role="img"
      aria-label={`QR kode pesanan ${text}`}
      shapeRendering="crispEdges"
    >
      <rect x="-4" y="-4" width={count + 8} height={count + 8} fill="#fff" />
      <path d={path} fill="#1F1F1F" />
    </svg>
  );
}
