import { createContext, useContext, useState } from "react";

const ResumeContext = createContext(null);

export function ResumeProvider({ children }) {
  const [resumeData, setResumeData] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [matchData, setMatchData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const reset = () => {
    setResumeData(null);
    setAnalysis(null);
    setMatchData(null);
    setError(null);
  };

  return (
    <ResumeContext.Provider value={{ resumeData, setResumeData, analysis, setAnalysis, matchData, setMatchData, loading, setLoading, error, setError, reset }}>
      {children}
    </ResumeContext.Provider>
  );
}

export const useResume = () => useContext(ResumeContext);
