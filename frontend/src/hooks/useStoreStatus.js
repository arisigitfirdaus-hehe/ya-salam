import { useEffect, useState } from "react";
import { isStoreOpenAt } from "../utils/storeHours";

const STATUS_REFRESH_MS = 15000;

export function useStoreStatus() {
  const [isStoreOpen, setIsStoreOpen] = useState(() => isStoreOpenAt());

  useEffect(() => {
    const updateStatus = () => setIsStoreOpen(isStoreOpenAt());
    const intervalId = window.setInterval(updateStatus, STATUS_REFRESH_MS);

    return () => window.clearInterval(intervalId);
  }, []);

  return isStoreOpen;
}
