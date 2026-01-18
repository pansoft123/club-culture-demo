import { useCallback, useEffect, useState } from "react";

const useUnregisterEvents = (authenticatedEthosFetch, cardId) => {
  const [loadingUnregisterEvents, setLoadingUnregisterEvents] = useState(false);
  const [errorUnregisterEvents, setErrorUnregisterEvents] = useState(null);
  const [unregisterResult, setUnregisterResult] = useState(null);
  const [pendingPayload, setPendingPayload] = useState(null);

  const unregisterEvents = useCallback((payload) => {
    const required = ["id"];
    const missing = required.filter((key) => !payload?.[key]);

    if (missing.length > 0) {
      setErrorUnregisterEvents(`Missing required fields: ${missing.join(", ")}`);
      return;
    }

    setPendingPayload({
      ...payload,
      response: "CANCEL",
    });
  }, []);

  useEffect(() => {
    if (!cardId || !pendingPayload) return;

    console.log("Unregister event payload", pendingPayload);

    let cancelled = false;

    const run = async () => {
      setLoadingUnregisterEvents(true);
      setErrorUnregisterEvents(null);

      try {
        const url = `x-unregister-student-event?cardId=${encodeURIComponent(cardId)}&id=${encodeURIComponent(
          pendingPayload.id,
        )}`;

        const response = await authenticatedEthosFetch(url, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(pendingPayload),
        });

        if (!response) {
          throw new Error("No response from server");
        }

        const parsedUnregister = await response.json().catch(() => null);

        if (!response.ok) {
          const raw = await response.text().catch(() => "");
          let message = response.statusText || "Server error";
          if (raw) {
            try {
              const parsedError = JSON.parse(raw);
              message = parsedError.message || parsedError.error || message;
            } catch (_err) {
              message = raw || message;
            }
          }
          throw new Error(message);
        }

        if (!cancelled) {
          setUnregisterResult(parsedUnregister);
        }
      } catch (error) {
        if (!cancelled) {
          setErrorUnregisterEvents(error.message || "Unregistration failed");
        }
      } finally {
        if (!cancelled) {
          setLoadingUnregisterEvents(false);
          setPendingPayload(null);
        }
      }
    };

    run();

    return () => {
      cancelled = true;
    };
  }, [authenticatedEthosFetch, cardId, pendingPayload]);

  return {
    unregisterEvents,
    loadingUnregisterEvents,
    errorUnregisterEvents,
    unregisterResult,
  };
};

export default useUnregisterEvents;
