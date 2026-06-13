import axios from "axios";

const api = axios.create({ baseURL: "/api" });

export const uploadResume = (file, onProgress) => {
  const formData = new FormData();
  formData.append("resume", file);
  return api.post("/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: (e) => onProgress && onProgress(Math.round((e.loaded * 100) / e.total)),
  });
};

export const analyzeResume = (resumeText, parsedData, fileName, originalName) =>
  api.post("/analyze", { resumeText, parsedData, fileName, originalName });

export const matchResume = (resumeText, jobDescription, fileName) =>
  api.post("/match", { resumeText, jobDescription, fileName });

export const getHistory = () => api.get("/history");
export const deleteHistory = (id) => api.delete(`/history/${id}`);
