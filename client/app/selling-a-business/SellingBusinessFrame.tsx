"use client";

import { useEffect, useState } from "react";

export default function SellingBusinessFrame() {
  const [height, setHeight] = useState(1800);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type !== "selling-guide-height") return;
      const nextHeight = Number(event.data.height);
      if (Number.isFinite(nextHeight) && nextHeight > 0) setHeight(nextHeight);
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  return (
    <iframe
      title="What is your business really worth? | Intaleks"
      src="/selling-a-business-content.html"
      className="block w-full border-0"
      style={{ height }}
    />
  );
}
