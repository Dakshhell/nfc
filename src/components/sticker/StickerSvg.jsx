import { forwardRef, useId, useMemo } from 'react';
import { buildQrMatrix } from '../../utils/qrMatrix';

function GoldStars({ cx, cy, count = 5, starSize = 44, gap = 22, gradId }) {
  const totalW = count * starSize * 2 + (count - 1) * gap;
  const startX = cx - totalW / 2 + starSize;

  return (
    <g>
      {Array.from({ length: count }).map((_, idx) => {
        const sx = startX + idx * (starSize * 2 + gap);
        const rOuter = starSize;
        const rInner = starSize * 0.42;
        const pts = [];
        for (let i = 0; i < 10; i += 1) {
          const angle = -Math.PI / 2 + (i * Math.PI) / 5;
          const r = i % 2 === 0 ? rOuter : rInner;
          pts.push(`${(sx + Math.cos(angle) * r).toFixed(1)},${(cy + Math.sin(angle) * r).toFixed(1)}`);
        }
        return (
          <polygon
            key={idx}
            points={pts.join(' ')}
            fill={`url(#${gradId})`}
            stroke="#FFF2B2"
            strokeWidth="1.5"
          />
        );
      })}
    </g>
  );
}

function NfcWaves({ x, y, scale = 1, color = '#09090B' }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} fill="none" stroke={color} strokeWidth="4.2" strokeLinecap="round">
      <path d="M 0 -10 A 14 14 0 0 1 0 10" />
      <path d="M 9 -17 A 24 24 0 0 1 9 17" />
      <path d="M 18 -24 A 34 34 0 0 1 18 24" />
      <path d="M 27 -31 A 44 44 0 0 1 27 31" />
    </g>
  );
}

function GoogleGLogo({ cx, cy, size = 130 }) {
  const s = size / 100;
  return (
    <g transform={`translate(${cx - 50 * s}, ${cy - 50 * s}) scale(${s})`}>
      <path
        fill="#4285F4"
        d="M96 51.1c0-3.4-.3-6.7-.9-9.8H50v18.6h25.8c-1.1 6-4.5 11.1-9.6 14.5v12h15.5C90.8 78 96 65.7 96 51.1z"
      />
      <path
        fill="#34A853"
        d="M50 98c13 0 23.9-4.3 31.8-11.6L66.3 74.4c-4.3 2.9-9.8 4.6-16.3 4.6-12.5 0-23.1-8.4-26.9-19.8H7.1v12.4C15 87.3 31.2 98 50 98z"
      />
      <path
        fill="#FBBC05"
        d="M23.1 59.2c-1-2.9-1.5-6-1.5-9.2s.5-6.3 1.5-9.2V28.4H7.1C3.9 34.9 2 42.2 2 50s1.9 15.1 5.1 21.6l16-12.4z"
      />
      <path
        fill="#EA4335"
        d="M50 21c7.1 0 13.4 2.4 18.4 7.2l13.8-13.8C73.9 6.7 63 2 50 2 31.2 2 15 12.7 7.1 28.4l16 12.4C26.9 29.4 37.5 21 50 21z"
      />
    </g>
  );
}

function InstagramLogo({ x, y, size = 150, gradId }) {
  const s = size / 100;
  return (
    <g transform={`translate(${x}, ${y}) scale(${s})`}>
      <rect x="0" y="0" width="100" height="100" rx="24" fill={`url(#${gradId})`} />
      <rect x="17" y="17" width="66" height="66" rx="18" fill="none" stroke="#FFFFFF" strokeWidth="7" />
      <circle cx="50" cy="50" r="16" fill="none" stroke="#FFFFFF" strokeWidth="7" />
      <circle cx="71" cy="29" r="5" fill="#FFFFFF" />
    </g>
  );
}

function WhatsAppLogo({ x, y, size = 150 }) {
  const s = size / 100;
  return (
    <g transform={`translate(${x}, ${y}) scale(${s})`}>
      <rect x="0" y="0" width="100" height="100" rx="24" fill="#25D366" />
      <path
        fill="#FFFFFF"
        d="M50 18c-17.6 0-32 14.1-32 31.5 0 5.6 1.5 11.1 4.4 15.9L17.5 82l17.1-4.5c4.7 2.5 10 3.9 15.4 3.9 17.6 0 32-14.1 32-31.5S67.6 18 50 18zm18.7 44.5c-.8 2.2-4.6 4.2-6.4 4.5-1.7.3-3.8.4-6.1-.4-1.4-.5-3.2-1.1-5.5-2.1-9.7-4.2-16-14-16.5-14.7-.5-.6-3.9-5.2-3.9-9.9s2.5-7.1 3.4-8c.9-.9 1.9-1.1 2.6-1.1h1.9c.6 0 1.4-.2 2.2 1.7.8 2 2.8 6.8 3 7.3.3.5.4 1.1.1 1.7-.3.6-.5 1-.9 1.6-.5.5-.9 1.2-1.4 1.6-.5.5-.9 1-.4 1.9.5.9 2.4 3.9 5.1 6.3 3.5 3.1 6.4 4.1 7.4 4.6.9.5 1.5.4 2-.2.6-.6 2.4-2.8 3.1-3.7.6-.9 1.3-.8 2.2-.5.9.3 5.7 2.7 6.7 3.2 1 .5 1.6.7 1.9 1.1.2.5.2 2.5-.6 4.7z"
      />
    </g>
  );
}

function CustomLinkIcon({ cx, cy, size = 130, gradId }) {
  const s = size / 100;
  return (
    <g transform={`translate(${cx - 50 * s}, ${cy - 50 * s}) scale(${s})`}>
      <circle cx="50" cy="50" r="46" fill="#121216" stroke={`url(#${gradId})`} strokeWidth="4" />
      <g fill="none" stroke={`url(#${gradId})`} strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M44 56a12 12 0 0 0 17 0l10-10a12 12 0 0 0-17-17l-5 5" />
        <path d="M56 44a12 12 0 0 0-17 0L29 54a12 12 0 0 0 17 17l5-5" />
      </g>
    </g>
  );
}

function StorefrontIcon({ x, y, size = 100 }) {
  const s = size / 100;
  return (
    <g transform={`translate(${x}, ${y}) scale(${s})`} fill="#09090B">
      <path d="M12 22h76l6 20c0 6-5 11-11 11-4 0-8-2-10-6-2 4-6 6-10 6s-8-2-10-6c-2 4-6 6-10 6s-8-2-10-6c-2 4-6 6-10 6-6 0-11-5-11-11l6-20z" />
      <path d="M18 56h64v32H18V56zm14 8v16h18V64H32zm26 0v24h12V64H58z" />
    </g>
  );
}

function GoldFlourish({ cx, cy, width = 380, gradId }) {
  const hw = width / 2;
  return (
    <g transform={`translate(${cx}, ${cy})`} fill="none" stroke={`url(#${gradId})`} strokeWidth="3.5" strokeLinecap="round">
      <path d={`M -${hw} 0 C -${hw * 0.65} -22, -${hw * 0.45} 22, -24 0`} />
      <path d={`M ${hw} 0 C ${hw * 0.65} -22, ${hw * 0.45} 22, 24 0`} />
      <path d="M 0 -22 L 10 0 L 0 12 L -10 0 Z" fill={`url(#${gradId})`} stroke="none" />
      <circle cx={-hw * 0.48} cy="12" r="4" fill={`url(#${gradId})`} stroke="none" />
      <circle cx={hw * 0.48} cy="12" r="4" fill={`url(#${gradId})`} stroke="none" />
    </g>
  );
}

function QrBlock({ cx, cy, boxSize, qrMatrix, goldGradId, ornate = false }) {
  const x = cx - boxSize / 2;
  const y = cy - boxSize / 2;
  const quietZone = Math.round(boxSize * 0.085);
  const innerSize = boxSize - quietZone * 2;

  return (
    <g>
      {ornate && (
        <rect
          x={x - 16}
          y={y - 16}
          width={boxSize + 32}
          height={boxSize + 32}
          rx="28"
          fill="#0B0B0D"
          stroke={`url(#${goldGradId})`}
          strokeWidth="5"
        />
      )}
      <rect
        x={x}
        y={y}
        width={boxSize}
        height={boxSize}
        rx="22"
        fill="#FFFFFF"
        stroke={`url(#${goldGradId})`}
        strokeWidth="7"
      />
      {qrMatrix ? (
        <g>
          {(() => {
            const cellSize = innerSize / qrMatrix.size;
            return qrMatrix.modules.map((m, i) => (
              <rect
                key={i}
                x={x + quietZone + m.x * cellSize}
                y={y + quietZone + m.y * cellSize}
                width={cellSize + 0.35}
                height={cellSize + 0.35}
                fill="#09090B"
              />
            ));
          })()}
        </g>
      ) : (
        <g>
          <rect
            x={x + quietZone}
            y={y + quietZone}
            width={innerSize}
            height={innerSize}
            rx="12"
            fill="#F4F4F5"
            stroke="#D4D4D8"
            strokeDasharray="10 8"
            strokeWidth="3"
          />
          <text
            x={cx}
            y={cy - 10}
            textAnchor="middle"
            fill="#52525B"
            fontSize="24"
            fontWeight="700"
            fontFamily="Inter, sans-serif"
          >
            Enter Valid URL
          </text>
          <text
            x={cx}
            y={cy + 24}
            textAnchor="middle"
            fill="#71717A"
            fontSize="18"
            fontFamily="Inter, sans-serif"
          >
            to generate live QR
          </text>
        </g>
      )}
    </g>
  );
}

const StickerSvg = forwardRef(function StickerSvg(
  {
    stickerType = 'googleReview',
    sizeId = '4x6',
    templateId = 'royal-gold',
    shopName = 'Our Shop Name',
    ownerName = '',
    logoUrl = '',
    targetUrl = '',
    combinedChannels = [],
    customHeading = 'Scan & Connect With Us',
    customDescription = 'Tap or scan to open our link',
    customButtonText = 'Tap or Scan to Open',
    className = '',
  },
  ref
) {
  const uid = useId().replace(/:/g, '');
  const goldGradId = `gold_${uid}`;
  const goldSoftId = `goldSoft_${uid}`;
  const igGradId = `ig_${uid}`;
  const bgGlowId = `bgGlow_${uid}`;
  const logoClipId = `logoClip_${uid}`;

  const isSquare = sizeId === '6x6';
  const W = isSquare ? 1800 : 1200;
  const H = 1800;
  const cx = W / 2;
  const isModern = templateId === 'modern-luxe';

  const qrMatrix = useMemo(() => buildQrMatrix(targetUrl), [targetUrl]);

  const displayShopName = (shopName || 'Our Shop Name').trim();
  const displayOwner = (ownerName || '').trim();

  // Dynamic font size so long shop names stay crisp inside the bottom card
  const shopFontSize =
    displayShopName.length > 26 ? 44 : displayShopName.length > 20 ? 52 : displayShopName.length > 14 ? 60 : 68;

  // Bottom shop card coordinates
  const cardW = isSquare ? 1480 : 1080;
  const cardH = 190;
  const cardX = (W - cardW) / 2;
  const cardY = H - 285;
  const dividerX = cardX + 245;
  const textCenterX = dividerX + (cardX + cardW - dividerX) / 2;

  // QR Box sizing
  const qrSize = isSquare ? 430 : 395;
  const qrCy = stickerType === 'combined' ? (isSquare ? 1055 : 1055) : isSquare ? 1020 : 1020;

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${W} ${H}`}
      className={className}
      role="img"
      aria-label={`${displayShopName} ${stickerType} NFC QR Sticker`}
    >
      <defs>
        <linearGradient id={goldGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF3B0" />
          <stop offset="28%" stopColor="#F5C542" />
          <stop offset="58%" stopColor="#D4AF37" />
          <stop offset="82%" stopColor="#9A721C" />
          <stop offset="100%" stopColor="#FCE38A" />
        </linearGradient>

        <linearGradient id={goldSoftId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#D4AF37" stopOpacity="0" />
          <stop offset="50%" stopColor="#F7D774" stopOpacity="1" />
          <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
        </linearGradient>

        <linearGradient id={igGradId} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FEDA75" />
          <stop offset="25%" stopColor="#FA7E1E" />
          <stop offset="55%" stopColor="#D62976" />
          <stop offset="80%" stopColor="#962FBF" />
          <stop offset="100%" stopColor="#4F5BD5" />
        </linearGradient>

        <radialGradient id={bgGlowId} cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#1D180C" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#050505" stopOpacity="1" />
        </radialGradient>

        <clipPath id={logoClipId}>
          <rect x={cardX + 46} y={cardY + 24} width="142" height="142" rx="22" />
        </clipPath>
      </defs>

      {/* Deep Obsidian Black Background */}
      <rect x="0" y="0" width={W} height={H} fill={isModern ? `url(#${bgGlowId})` : '#050505'} />

      {/* Top-Left Metallic Gold Flowing Ribbon */}
      <path
        d={`M 0 0 L ${isSquare ? 520 : 410} 0 C ${isSquare ? 260 : 190} 95, ${isSquare ? 105 : 80} 230, 0 ${isSquare ? 430 : 370} Z`}
        fill={`url(#${goldGradId})`}
      />
      <path
        d={`M 0 ${isSquare ? 470 : 405} C ${isSquare ? 115 : 90} 240, ${isSquare ? 285 : 215} 95, ${isSquare ? 570 : 445} 0`}
        fill="none"
        stroke={`url(#${goldGradId})`}
        strokeWidth="6"
      />

      {/* Bottom Sweeping Gold Ribbon (behind bottom shop card) */}
      <path
        d={`M 0 ${H - 365} Q ${W * 0.25} ${H - 395}, ${W * 0.55} ${H - 275} T ${W} ${H - 360} L ${W} ${H - 110} Q ${W * 0.6} ${H - 170}, 0 ${H - 65} Z`}
        fill={`url(#${goldGradId})`}
        opacity="0.95"
      />
      <path
        d={`M ${W * 0.55} ${H - 305} C ${W * 0.78} ${H - 375}, ${W * 0.92} ${H - 520}, ${W} ${H - 690}`}
        fill="none"
        stroke={`url(#${goldGradId})`}
        strokeWidth="6"
      />

      {/* Modern Luxe Additional Framing */}
      {isModern && (
        <g fill="none">
          <rect
            x="28"
            y="28"
            width={W - 56}
            height={H - 56}
            rx="36"
            stroke={`url(#${goldGradId})`}
            strokeWidth="3"
            opacity="0.55"
          />
          <ellipse
            cx={cx}
            cy={H * 0.44}
            rx={W * 0.45}
            ry={H * 0.41}
            stroke={`url(#${goldGradId})`}
            strokeWidth="2.5"
            opacity="0.35"
          />
        </g>
      )}

      {/* ==================== HEADER & BRANDING BY TYPE ==================== */}

      {stickerType === 'googleReview' && (
        <g>
          {/* Top Gold Dividers & Google G */}
          <rect x={cx - (isSquare ? 460 : 340)} y="142" width={isSquare ? 310 : 210} height="4" fill={`url(#${goldSoftId})`} />
          <rect x={cx + 150} y="142" width={isSquare ? 310 : 210} height="4" fill={`url(#${goldSoftId})`} />
          <GoogleGLogo cx={cx} cy="150" size={185} />

          <text
            x={cx}
            y="325"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={isSquare ? 82 : 76}
            fontWeight="800"
            fontFamily="Inter, sans-serif"
          >
            Rate Us on
          </text>

          {/* Multicolor Google Wordmark */}
          <text
            x={cx}
            y="505"
            textAnchor="middle"
            fontSize={isSquare ? 215 : 195}
            fontWeight="700"
            fontFamily="Inter, sans-serif"
            letterSpacing="-4"
          >
            <tspan fill="#4285F4">G</tspan>
            <tspan fill="#EA4335">o</tspan>
            <tspan fill="#FBBC05">o</tspan>
            <tspan fill="#4285F4">g</tspan>
            <tspan fill="#34A853">l</tspan>
            <tspan fill="#EA4335">e</tspan>
          </text>

          <text
            x={cx}
            y="625"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={isSquare ? 100 : 94}
            fontWeight="800"
            fontFamily="Inter, sans-serif"
          >
            Reviews
          </text>

          <GoldStars cx={cx} cy="710" starSize={46} gap={26} gradId={goldGradId} />

          <text
            x={cx}
            y="805"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={isSquare ? 48 : 42}
            fontWeight="600"
            fontFamily="Inter, sans-serif"
          >
            Your Feedback Helps Us
          </text>
          <text
            x={cx}
            y="885"
            textAnchor="middle"
            fill={`url(#${goldGradId})`}
            fontSize={isSquare ? 84 : 76}
            fontWeight="700"
            fontFamily="'Dancing Script', cursive, serif"
          >
            Grow Better ♡
          </text>
        </g>
      )}

      {stickerType === 'instagram' && (
        <g>
          <rect x={cx - (isSquare ? 480 : 370)} y="150" width={isSquare ? 220 : 140} height="4" fill={`url(#${goldSoftId})`} />
          <rect x={cx + (isSquare ? 260 : 230)} y="150" width={isSquare ? 220 : 140} height="4" fill={`url(#${goldSoftId})`} />
          <text
            x={cx}
            y="168"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={isSquare ? 62 : 56}
            fontWeight="800"
            fontFamily="Inter, sans-serif"
          >
            Follow Us on
          </text>

          <InstagramLogo x={cx - (isSquare ? 470 : 410)} y="260" size={isSquare ? 235 : 210} gradId={igGradId} />
          <text
            x={cx + (isSquare ? 145 : 130)}
            y="430"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={isSquare ? 165 : 145}
            fontWeight="700"
            fontFamily="'Dancing Script', cursive, serif"
          >
            Instagram
          </text>

          <rect x={cx - (isSquare ? 490 : 390)} y="575" width={isSquare ? 200 : 130} height="4" fill={`url(#${goldSoftId})`} />
          <rect x={cx + (isSquare ? 290 : 260)} y="575" width={isSquare ? 200 : 130} height="4" fill={`url(#${goldSoftId})`} />
          <text
            x={cx}
            y="592"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={isSquare ? 52 : 46}
            fontWeight="700"
            fontFamily="Inter, sans-serif"
          >
            Join Our Community
          </text>

          <GoldStars cx={cx} cy="690" starSize={48} gap={26} gradId={goldGradId} />

          <text
            x={cx}
            y="795"
            textAnchor="middle"
            fill={`url(#${goldGradId})`}
            fontSize={isSquare ? 82 : 72}
            fontWeight="700"
            fontFamily="'Dancing Script', cursive, serif"
          >
            Connect &amp; Share ♡
          </text>
        </g>
      )}

      {stickerType === 'whatsapp' && (
        <g>
          <rect x={cx - (isSquare ? 490 : 380)} y="150" width={isSquare ? 180 : 110} height="4" fill={`url(#${goldSoftId})`} />
          <rect x={cx + (isSquare ? 310 : 270)} y="150" width={isSquare ? 180 : 110} height="4" fill={`url(#${goldSoftId})`} />
          <text
            x={cx}
            y="168"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={isSquare ? 58 : 52}
            fontWeight="800"
            fontFamily="Inter, sans-serif"
          >
            Chat With Us on
          </text>

          <WhatsAppLogo x={cx - (isSquare ? 470 : 410)} y="260" size={isSquare ? 235 : 210} />
          <text
            x={cx + (isSquare ? 145 : 135)}
            y="428"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={isSquare ? 160 : 140}
            fontWeight="700"
            fontFamily="'Dancing Script', cursive, serif"
          >
            WhatsApp
          </text>

          <rect x={cx - (isSquare ? 490 : 390)} y="575" width={isSquare ? 200 : 130} height="4" fill={`url(#${goldSoftId})`} />
          <rect x={cx + (isSquare ? 290 : 260)} y="575" width={isSquare ? 200 : 130} height="4" fill={`url(#${goldSoftId})`} />
          <text
            x={cx}
            y="592"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={isSquare ? 52 : 46}
            fontWeight="700"
            fontFamily="Inter, sans-serif"
          >
            Join Our Community
          </text>

          <GoldStars cx={cx} cy="690" starSize={48} gap={26} gradId={goldGradId} />

          <text
            x={cx}
            y="795"
            textAnchor="middle"
            fill={`url(#${goldGradId})`}
            fontSize={isSquare ? 82 : 72}
            fontWeight="700"
            fontFamily="'Dancing Script', cursive, serif"
          >
            Connect &amp; Share ♡
          </text>
        </g>
      )}

      {stickerType === 'combined' && (
        <g>
          <GoldFlourish cx={cx} cy="120" width={isSquare ? 460 : 360} gradId={goldGradId} />
          <text
            x={cx}
            y="230"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={isSquare ? 78 : 66}
            fontWeight="800"
            fontFamily="Inter, sans-serif"
          >
            CONNECT &amp; REVIEW US
          </text>
          <text
            x={cx}
            y="328"
            textAnchor="middle"
            fill={`url(#${goldGradId})`}
            fontSize={isSquare ? 88 : 76}
            fontWeight="700"
            fontFamily="'Dancing Script', cursive, serif"
          >
            Tap or Scan to Connect
          </text>

          <GoldStars cx={cx} cy="425" starSize={44} gap={24} gradId={goldGradId} />

          <text
            x={cx}
            y="525"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={isSquare ? 40 : 34}
            fontWeight="500"
            fontFamily="Inter, sans-serif"
          >
            Your Feedback &amp; Support Helps Us Grow ♡
          </text>

          {/* Dynamic Channel Pills */}
          {(() => {
            const channels =
              combinedChannels && combinedChannels.length > 0
                ? combinedChannels
                : [
                    { key: 'googleReview', label: 'Google Reviews' },
                    { key: 'instagram', label: 'Instagram' },
                    { key: 'whatsapp', label: 'WhatsApp' },
                  ];
            const pillW = isSquare ? 370 : 300;
            const pillH = 128;
            const pillGap = isSquare ? 46 : 32;
            const totalRowW = channels.length * pillW + (channels.length - 1) * pillGap;
            const startX = cx - totalRowW / 2;
            const pillY = 585;

            return (
              <g>
                {channels.map((ch, idx) => {
                  const px = startX + idx * (pillW + pillGap);
                  const pcx = px + pillW / 2;
                  return (
                    <g key={ch.key}>
                      <rect
                        x={px}
                        y={pillY}
                        width={pillW}
                        height={pillH}
                        rx="22"
                        fill="#141416"
                        stroke={`url(#${goldGradId})`}
                        strokeWidth="3.5"
                      />
                      {ch.key === 'googleReview' && (
                        <>
                          <GoogleGLogo cx={px + 65} cy={pillY + 64} size={74} />
                          <text x={px + 120} y={pillY + 55} fill="#FFFFFF" fontSize={isSquare ? 34 : 28} fontWeight="700" fontFamily="Inter, sans-serif">
                            Google
                          </text>
                          <text x={px + 120} y={pillY + 88} fill="#D4D4D8" fontSize={isSquare ? 24 : 20} fontWeight="600" fontFamily="Inter, sans-serif">
                            Reviews ★★★★★
                          </text>
                        </>
                      )}
                      {ch.key === 'instagram' && (
                        <>
                          <InstagramLogo x={px + 26} y={pillY + 26} size={76} gradId={igGradId} />
                          <text x={px + 120} y={pillY + 75} fill="#FFFFFF" fontSize={isSquare ? 34 : 29} fontWeight="700" fontFamily="'Dancing Script', cursive, serif">
                            Instagram
                          </text>
                        </>
                      )}
                      {ch.key === 'whatsapp' && (
                        <>
                          <WhatsAppLogo x={px + 26} y={pillY + 26} size={76} />
                          <text x={px + 120} y={pillY + 74} fill="#FFFFFF" fontSize={isSquare ? 32 : 27} fontWeight="700" fontFamily="Inter, sans-serif">
                            WhatsApp
                          </text>
                        </>
                      )}
                      {(ch.key === 'custom' || ch.key === 'website') && (
                        <>
                          <CustomLinkIcon cx={px + 65} cy={pillY + 64} size={74} gradId={goldGradId} />
                          <text x={px + 120} y={pillY + 74} fill="#FFFFFF" fontSize={isSquare ? 28 : 24} fontWeight="700" fontFamily="Inter, sans-serif">
                            {ch.key === 'website' ? 'Website' : 'Custom Link'}
                          </text>
                        </>
                      )}

                      {/* Connector Line Down to QR */}
                      <path
                        d={`M ${pcx} ${pillY + pillH} L ${pcx} ${pillY + pillH + 55} L ${cx} ${qrCy - qrSize / 2 - 22}`}
                        fill="none"
                        stroke={`url(#${goldGradId})`}
                        strokeWidth="3"
                        opacity="0.75"
                      />
                    </g>
                  );
                })}
              </g>
            );
          })()}
        </g>
      )}

      {stickerType === 'custom' && (
        <g>
          <GoldFlourish cx={cx} cy="120" width={isSquare ? 420 : 340} gradId={goldGradId} />
          <CustomLinkIcon cx={cx} cy="255" size={160} gradId={goldGradId} />
          <text
            x={cx}
            y="430"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize={isSquare ? 68 : 56}
            fontWeight="800"
            fontFamily="Inter, sans-serif"
          >
            {(customHeading || 'Scan & Connect').slice(0, 32)}
          </text>
          <GoldStars cx={cx} cy="525" starSize={44} gap={24} gradId={goldGradId} />
          <text
            x={cx}
            y="635"
            textAnchor="middle"
            fill={`url(#${goldGradId})`}
            fontSize={isSquare ? 42 : 36}
            fontWeight="600"
            fontFamily="Inter, sans-serif"
          >
            {(customDescription || 'Tap or scan to open our link').slice(0, 52)}
          </text>
        </g>
      )}

      {/* ==================== QR CODE & CALLOUTS ==================== */}

      {/* Decorative Gold Ticks Left & Right of QR (Instagram & WhatsApp) */}
      {(stickerType === 'instagram' || stickerType === 'whatsapp') && (
        <g stroke={`url(#${goldGradId})`} strokeWidth="10" strokeLinecap="round">
          <line x1={cx - qrSize / 2 - 90} y1={qrCy - 75} x2={cx - qrSize / 2 - 42} y2={qrCy - 45} />
          <line x1={cx - qrSize / 2 - 102} y1={qrCy} x2={cx - qrSize / 2 - 48} y2={qrCy} />
          <line x1={cx - qrSize / 2 - 90} y1={qrCy + 75} x2={cx - qrSize / 2 - 42} y2={qrCy + 45} />
          {stickerType === 'instagram' && (
            <>
              <line x1={cx + qrSize / 2 + 42} y1={qrCy - 45} x2={cx + qrSize / 2 + 90} y2={qrCy - 75} />
              <line x1={cx + qrSize / 2 + 48} y1={qrCy} x2={cx + qrSize / 2 + 102} y2={qrCy} />
              <line x1={cx + qrSize / 2 + 42} y1={qrCy + 45} x2={cx + qrSize / 2 + 90} y2={qrCy + 75} />
            </>
          )}
        </g>
      )}

      {/* Google Review Left Gold Ticks */}
      {stickerType === 'googleReview' && (
        <g stroke={`url(#${goldGradId})`} strokeWidth="10" strokeLinecap="round">
          <line x1={cx - qrSize / 2 - 90} y1={qrCy - 75} x2={cx - qrSize / 2 - 42} y2={qrCy - 45} />
          <line x1={cx - qrSize / 2 - 102} y1={qrCy} x2={cx - qrSize / 2 - 48} y2={qrCy} />
          <line x1={cx - qrSize / 2 - 90} y1={qrCy + 75} x2={cx - qrSize / 2 - 42} y2={qrCy + 45} />
        </g>
      )}

      {/* Main QR Code Block */}
      <QrBlock
        cx={cx}
        cy={qrCy}
        boxSize={qrSize}
        qrMatrix={qrMatrix}
        goldGradId={goldGradId}
        ornate={stickerType === 'combined' || isModern}
      />

      {/* Right-Side Curved Arrow + NFC Waves (Google Review & WhatsApp) */}
      {(stickerType === 'googleReview' || stickerType === 'whatsapp') && (
        <g>
          <path
            d={`M ${cx + qrSize / 2 + 160} ${qrCy - 70} Q ${cx + qrSize / 2 + 115} ${qrCy - 125}, ${cx + qrSize / 2 + 45} ${qrCy - 105}`}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <polyline
            points={`${cx + qrSize / 2 + 65},${qrCy - 122} ${cx + qrSize / 2 + 42},${qrCy - 104} ${cx + qrSize / 2 + 68},${qrCy - 90}`}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text x={cx + qrSize / 2 + 45} y={qrCy - 5} fill="#FFFFFF" fontSize="38" fontWeight="700" fontFamily="Inter, sans-serif">
            Tap or
          </text>
          <NfcWaves x={cx + qrSize / 2 + 175} y={qrCy - 18} scale={0.75} color="#FFFFFF" />
          <text x={cx + qrSize / 2 + 45} y={qrCy + 42} fill="#FFFFFF" fontSize="38" fontWeight="700" fontFamily="Inter, sans-serif">
            Scan
          </text>
          <text x={cx + qrSize / 2 + 45} y={qrCy + 82} fill="#E4E4E7" fontSize="28" fontWeight="500" fontFamily="Inter, sans-serif">
            {stickerType === 'googleReview' ? 'to Review' : 'to Connect'}
          </text>
        </g>
      )}

      {/* Right-Side "1 SCAN • N CHANNELS" for Combined */}
      {stickerType === 'combined' && (
        <g>
          <line
            x1={cx + qrSize / 2 + 22}
            y1={qrCy}
            x2={cx + qrSize / 2 + 68}
            y2={qrCy}
            stroke={`url(#${goldGradId})`}
            strokeWidth="4"
          />
          <text x={cx + qrSize / 2 + 82} y={qrCy - 10} fill="#FFFFFF" fontSize="30" fontWeight="800" fontFamily="Inter, sans-serif">
            1 SCAN •
          </text>
          <text x={cx + qrSize / 2 + 82} y={qrCy + 30} fill="#FFFFFF" fontSize="30" fontWeight="800" fontFamily="Inter, sans-serif">
            {`${Math.max(1, combinedChannels?.length || 3)} CHANNELS`}
          </text>
        </g>
      )}

      {/* Gold Pill CTA Below QR */}
      {(() => {
        const pillW = stickerType === 'combined' ? 540 : 520;
        const pillH = 72;
        const pillX = cx - pillW / 2;
        const pillY = qrCy + qrSize / 2 + 24;
        const ctaText =
          stickerType === 'googleReview'
            ? 'TAP OR SCAN TO REVIEW'
            : stickerType === 'instagram'
            ? 'Tap or Scan to Follow'
            : stickerType === 'whatsapp'
            ? 'Tap or Scan to Chat'
            : stickerType === 'combined'
            ? 'TAP OR SCAN TO CONNECT'
            : (customButtonText || 'Tap or Scan to Open').slice(0, 32);

        return (
          <g>
            <rect
              x={pillX}
              y={pillY}
              width={pillW}
              height={pillH}
              rx="36"
              fill={`url(#${goldGradId})`}
              stroke="#FFF3B0"
              strokeWidth="2"
            />
            {(stickerType === 'instagram' || stickerType === 'whatsapp' || stickerType === 'custom') && (
              <NfcWaves x={pillX + 36} y={pillY + 36} scale={0.62} color="#09090B" />
            )}
            <text
              x={stickerType === 'instagram' || stickerType === 'whatsapp' || stickerType === 'custom' ? cx + 18 : cx}
              y={pillY + 46}
              textAnchor="middle"
              fill="#09090B"
              fontSize="28"
              fontWeight="800"
              fontFamily="Inter, sans-serif"
            >
              {ctaText}
            </text>
          </g>
        );
      })()}

      {/* Combined Sub-Caption */}
      {stickerType === 'combined' && (
        <text
          x={cx}
          y={qrCy + qrSize / 2 + 132}
          textAnchor="middle"
          fill="#E4E4E7"
          fontSize="25"
          fontWeight="500"
          fontFamily="Inter, sans-serif"
        >
          {`Scan once to access ${
            combinedChannels?.length
              ? combinedChannels.map((c) => c.shortLabel || c.label).join(', ')
              : 'Google, Instagram & WhatsApp'
          }`}
        </text>
      )}

      {/* ==================== BOTTOM WHITE SHOP CARD ==================== */}
      <rect
        x={cardX}
        y={cardY}
        width={cardW}
        height={cardH}
        rx="28"
        fill="#FFFFFF"
        stroke={`url(#${goldGradId})`}
        strokeWidth="7"
      />

      {logoUrl ? (
        <image
          href={logoUrl}
          x={cardX + 46}
          y={cardY + 24}
          width="142"
          height="142"
          preserveAspectRatio="xMidYMid slice"
          clipPath={`url(#${logoClipId})`}
        />
      ) : (
        <StorefrontIcon x={cardX + 54} y={cardY + 34} size={126} />
      )}

      <line
        x1={dividerX}
        y1={cardY + 34}
        x2={dividerX}
        y2={cardY + cardH - 34}
        stroke="#18181B"
        strokeWidth="5"
        strokeLinecap="round"
      />

      <text
        x={textCenterX}
        y={displayOwner ? cardY + 92 : cardY + 114}
        textAnchor="middle"
        fill="#09090B"
        fontSize={shopFontSize}
        fontWeight="800"
        fontFamily="Inter, sans-serif"
      >
        {displayShopName}
      </text>

      {displayOwner && (
        <text
          x={textCenterX}
          y={cardY + 148}
          textAnchor="middle"
          fill="#27272A"
          fontSize="32"
          fontWeight="600"
          fontFamily="Inter, sans-serif"
        >
          {`— Owner: ${displayOwner} —`}
        </text>
      )}

      {/* Footer Thank You */}
      <text
        x={cx}
        y={H - 38}
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="42"
        fontStyle="italic"
        fontWeight="600"
        fontFamily="Inter, sans-serif"
      >
        Thank You for Your Support{' '}
        <tspan fill={`url(#${goldGradId})`} fontStyle="normal">
          ♡
        </tspan>
      </text>
    </svg>
  );
});

export default StickerSvg;
