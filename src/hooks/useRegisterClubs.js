import { useCallback, useEffect, useState } from "react";

const useRegisterClubs = (authenticatedEthosFetch, cardId) => {
  const [loadingRegisterClubs, setLoadingRegisterClubs] = useState(false);
  const [errorRegisterClubs, setErrorRegisterClubs] = useState(null);
  const [registerResult, setRegisterResult] = useState(null);
  const [pendingPayload, setPendingPayload] = useState(null);

  const termCode = process.env.TERMCODE || "202520";

  const registerClubs = useCallback(
    (payload) => {
      setPendingPayload({
        ...payload,
        termCode: termCode,
      });
    },
    [termCode],
  );

  console.log("pendingPayload", pendingPayload);

  useEffect(() => {
    if (!cardId || !pendingPayload) return;

    let cancelled = false;

    const run = async () => {
      setLoadingRegisterClubs(true);
      setErrorRegisterClubs(null);

      try {
        const url = `x-register-student-club?cardId=${encodeURIComponent(cardId)}&id=${encodeURIComponent(
          pendingPayload.id,
        )}&actcCode=${encodeURIComponent(pendingPayload.actcCode)}&termCode=${encodeURIComponent(
          pendingPayload.termCode,
        )}`;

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
          throw new Error(response.statusText || "Server error");
        }

        if (!cancelled) {
          setRegisterResult(parsedRegister);
        }
      } catch (error) {
        if (!cancelled) {
          setErrorRegisterClubs(error.message || "Registration failed");
        }
      } finally {
        if (!cancelled) {
          setLoadingRegisterClubs(false);
          setPendingPayload(null);
        }
      }
    };

    run();

    return () => {
      cancelled = true;
    };
  }, [authenticatedEthosFetch, cardId, pendingPayload, termCode]);

  return {
    registerClubs,
    loadingRegisterClubs,
    errorRegisterClubs,
    registerResult,
  };
};

export default useRegisterClubs;
