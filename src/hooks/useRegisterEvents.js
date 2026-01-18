import { useCallback, useEffect, useState } from "react";

const useRegisterEvents = (authenticatedEthosFetch, cardId) => {
  const [loadingRegisterEvents, setLoadingRegisterEvents] = useState(false);
  const [errorRegisterEvents, setErrorRegisterEvents] = useState(null);
  const [registerResult, setRegisterResult] = useState(null);
  const [pendingPayload, setPendingPayload] = useState(null);

  const registerEvents = useCallback((payload) => {
    const required = ["eventReferenceNumber", "function", "registrantId"];
    const missing = required.filter((key) => !payload?.[key]);

    if (missing.length > 0) {
      setErrorRegisterEvents(`Missing required fields: ${missing.join(", ")}`);
      return;
    }

    setPendingPayload({
      ...payload,
      response: "ATTEND",
    });
  }, []);

  useEffect(() => {
    if (!cardId || !pendingPayload) return;

    let cancelled = false;

    const run = async () => {
      console.log("Register event payload", pendingPayload);
      setLoadingRegisterEvents(true);
      setErrorRegisterEvents(null);

      try {
        const url = `x-register-student-event?cardId=${encodeURIComponent(cardId)}&eventReferenceNumber=${encodeURIComponent(
          pendingPayload.eventReferenceNumber,
        )}&function=${encodeURIComponent(pendingPayload.function)}&registrantId=${encodeURIComponent(
          pendingPayload.registrantId,
        )}&response=${encodeURIComponent(pendingPayload.response)}`;

        const response = await authenticatedEthosFetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(pendingPayload),
        });

        if (!response) {
          throw new Error("No response from server");
        }

        const parsedRegister = await response.json().catch(() => null);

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
          setRegisterResult(parsedRegister);
        }
      } catch (error) {
        if (!cancelled) {
          setErrorRegisterEvents(error.message || "Registration failed");
        }
      } finally {
        if (!cancelled) {
          setLoadingRegisterEvents(false);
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
    registerEvents,
    loadingRegisterEvents,
    errorRegisterEvents,
    registerResult,
  };
};

export default useRegisterEvents;
