import { useEffect, useState } from "react";
import { getStudentPlatformStatus } from "@/features/home/services/studentPlatformApi";

export function useStudentPlatformStatus() {
  const [status, setStatus] = useState({
    enabled: false,
    loading: true,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();

    async function loadStatus() {
      try {
        const data = await getStudentPlatformStatus({
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setStatus({
            ...data,
            enabled: Boolean(data.enabled),
            loading: false,
            error: null,
          });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setStatus({
            enabled: false,
            loading: false,
            error,
          });
        }
      }
    }

    loadStatus();

    return () => {
      controller.abort();
    };
  }, []);

  return status;
}
