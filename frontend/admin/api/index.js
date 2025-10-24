
import {baseurl} from '../../constants/Url.jsx';

async function fetchJSON(url, options = {}) {
  const res = await fetch(`${baseurl}${url}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    ...options,
  });
  if (!res.ok) {
    throw new Error(`API error: ${res.status}`);
  }
  return res.json();
}

// College stats
export const fetchDepartmentSummary = () =>
  fetchJSON("/api/admin/department-summary");

export const fetchCollegeTrend = () =>
  fetchJSON("/api/admin/college-trends");

// Department trend (POST with body)
export const fetchDepartmentTrend = (dept) =>
  fetchJSON("/api/admin/department-base", {
    method: "POST",
    body: JSON.stringify({ department: dept }),
  });

// Department students (POST with body)
export const fetchDepartmentStudents = (dept) =>
  fetchJSON("/api/admin/department-student", {
    method: "POST",
    body: JSON.stringify({ department: dept }),
  });