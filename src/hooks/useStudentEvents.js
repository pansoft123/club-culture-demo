import { useCallback, useEffect, useState } from "react";

// Preserve raw API shape; only provide empty defaults to avoid undefined access downstream.
const emptyStudentEvents = { registeredClubs: [], clubsToRegister: [] };

const useStudentEvents = (authenticatedEthosFetch, cardId) => {
  const [loadingStudentEvents, setLoadingStudentEvents] = useState(false);
  const [errorStudentEvents, setErrorStudentEvents] = useState(null);
  const [studentEvents, setStudentEvents] = useState(emptyStudentEvents);

  const fetchStudentEvents = useCallback(() => {
    if (!cardId) return;

    setErrorStudentEvents(null);
    setLoadingStudentEvents(true);

    const resourcePath = `x-student-events?cardId=${cardId}`;
    const options = {
      headers: {
        Accept: "application/json",
      },
    };

    authenticatedEthosFetch(resourcePath, options)
      .then((response) => response.json())
      .then((result) => setStudentEvents(result ?? emptyStudentEvents))
      .catch((error) => {
        setStudentEvents(emptyStudentEvents);
        setErrorStudentEvents(error.message);
      })
      .finally(() => setLoadingStudentEvents(false));
  }, [authenticatedEthosFetch, cardId]);

  useEffect(() => {
    fetchStudentEvents();
  }, [fetchStudentEvents]);

  return { loadingStudentEvents, errorStudentEvents, studentEvents, refetchStudentEvents: fetchStudentEvents };
};

export default useStudentEvents;
