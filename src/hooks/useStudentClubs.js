import { useEffect, useState } from "react";

// Preserve raw API shape; only provide empty defaults to avoid undefined access downstream.
const emptyStudentClubs = { registeredClubs: [], clubsToRegister: [] };

const useStudentClubs = (authenticatedEthosFetch, cardId) => {
  const [loadingStudentClubs, setLoadingStudentClubs] = useState(false);
  const [errorStudentClubs, setErrorStudentClubs] = useState(null);
  const [studentClubs, setStudentClubs] = useState(emptyStudentClubs);

  useEffect(() => {
    if (!cardId) return;

    setErrorStudentClubs(null);
    setLoadingStudentClubs(true);

    // const resourcePath = `get-student-clubs-and-events?cardId=${cardId}`;
    const resourcePath = `x-student-clubs?cardId=${cardId}`;
    const options = {
      headers: {
        Accept: "application/json",
      },
    };

    authenticatedEthosFetch(resourcePath, options)
      .then((response) => response.json())
      .then((result) => setStudentClubs(result ?? emptyStudentClubs))
      .catch((error) => {
        setStudentClubs(emptyStudentClubs);
        setErrorStudentClubs(error.message);
      })
      .finally(() => setLoadingStudentClubs(false));
  }, [authenticatedEthosFetch, cardId]);

  return { loadingStudentClubs, errorStudentClubs, studentClubs };
};

export default useStudentClubs;
