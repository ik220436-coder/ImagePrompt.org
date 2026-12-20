import React, { useEffect, useMemo, useRef, useState } from 'react';

interface AdUnitProps {
  adKey: string;
  width: number;
  height: number;
  title?: string;
  className?: string;
}

export const AdUnit: React.FC<AdUnitProps> = ({
  adKey,
  width,
  height,
  title = 'Advertisement',
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number>(1);

  const safeKey = useMemo(() => adKey.replace(/[^a-zA-Z0-9_-]/g, ''), [adKey]);
  const safeWidth = Math.max(1, Math.round(width));
  const safeHeight = Math.max(1, Math.round(height));

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const available = el.clientWidth;
      if (available > 0 && available < safeWidth) {
        setScale(available / safeWidth);
      } else {
        setScale(1);
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, [safeWidth]);

  const srcDoc = useMemo(() => {
    const optionsJson = JSON.stringify({
      key: safeKey,
      format: 'iframe',
      height: safeHeight,
      width: safeWidth,
      params: {},
    });

    return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <base target="_blank" />
    <style>
      html, body {
        margin: 0;
        padding: 0;
        width: 100%;
        height: 100%;
        overflow: hidden;
        background: transparent;
        display: flex;
        align-items: center;
        justify-content: center;
      }
    </style>
  </head>
  <body>
    <script>
      atOptions = ${optionsJson};
    </script>
    <script data-cfasync="false" src="https://bicea.org/22/${safeKey}"></script>
  </body>
</html>`;
  }, [safeKey, safeWidth, safeHeight]);

  const scaledWidth = Math.round(safeWidth * scale);
  const scaledHeight = Math.round(safeHeight * scale);

  return (
    <div
      ref={containerRef}
      className={`w-full flex flex-col items-center justify-center ${className}`}
    >
      <span className="text-[10px] uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5 select-none">
        Advertisement
      </span>
      <div
        className="relative overflow-hidden mx-auto"
        style={{ width: `${scaledWidth}px`, height: `${scaledHeight}px` }}
      >
        <iframe
          title={title}
          srcDoc={srcDoc}
          width={safeWidth}
          height={safeHeight}
          scrolling="no"
          frameBorder={0}
          loading="lazy"
          style={{
            width: `${safeWidth}px`,
            height: `${safeHeight}px`,
            border: 'none',
            display: 'block',
            transform: scale < 1 ? `scale(${scale})` : undefined,
            transformOrigin: 'top left',
          }}
        />
      </div>
    </div>
  );
};
