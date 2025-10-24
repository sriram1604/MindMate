import { useEffect, useState } from "react";
import PieDepartmentChart from "./PieDepartmentChart.jsx";
import DepartmentSummaryTable from "./DepartmentSummaryTable.jsx";
import CollegeTrendChart from "./CollegeTrendChart.jsx";
import DepartmentTrendChart from "./DepartmentTrendChart.jsx";
import StudentList from "./StudentList.jsx";

import { baseurl } from "../../constants/Url.jsx";
import Select from 'react-select';
import CollegeSeverityChart from "./Collegebar.jsx";
import { DepartmentSeverityChart } from "./Departmentbar.jsx";

export default function Dashboard() {
  const [summary, setSummary] = useState([]);
  const [collegeTrend, setCollegeTrend] = useState([]);
  const [deptTrend, setDeptTrend] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedDept, setSelectedDept] = useState("");

  // Helper fetch function
  const fetchJSON = async (url, options = {}) => {
    const res = await fetch(`${baseurl}${url}`, {
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      ...options,
    });
    if (!res.ok) throw new Error(`API error: ${res.status}`);
    return res.json();
  };

  // Fetch summary and college trend
  useEffect(() => {
    const fetchData = async () => {
      try {
        const deptSummary = await fetchJSON("/api/admin/department-summary");
        setSummary(deptSummary || []);

        const collegeTr = await fetchJSON("/api/admin/college-trends");
        const result = [
          ...collegeTr,
          { activePercent: deptSummary.active_percentage }
        ];
        setCollegeTrend(result || []);
      } catch (err) {
        console.error("Error fetching summary or college trend:", err);
        setSummary([]);
        setCollegeTrend([]);
      }
    };
    fetchData();
  }, []);
  console.log(collegeTrend);

  // Fetch department trend and students
  const handleSelectDept = async (dept) => {
    setSelectedDept(dept);
    if (!dept) return;

    try {
      const trendData = await fetchJSON("/api/admin/department-base", {
        method: "POST",
        body: JSON.stringify({ department: dept }),
      });
      setDeptTrend(trendData || []);

      const studentsData = await fetchJSON("/api/admin/department-student", {
        method: "POST",
        body: JSON.stringify({ department: dept }),
      });
      setStudents(studentsData || []);
    } catch (err) {
      console.error("Error fetching department data:", err);
      setDeptTrend([]);
      setStudents([]);
    }
  };
  console.log(students);
  const options = summary?.map(s => ({ value: s.department, label: s.department }));

  return (
    <div className="p-6 space-y-6 bg-base min-h-screen">
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <PieDepartmentChart data={summary || []} />
        <DepartmentSummaryTable data={summary || []} />
      </div>

      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
      <CollegeTrendChart data={collegeTrend || []} />
      <CollegeSeverityChart summary={summary || []} />
      </div>
      

      {/* Bottom */}
      <div className="bg-base shadow rounded-2xl p-4 space-y-4">
        <div className="flex gap-4 items-center">
          <label className="font-semibold">Select Department:</label>
          
          <Select
            options={options}
            onChange={(selected) => handleSelectDept(selected.value)}
            className="w-64"
            classNamePrefix="custom"
            styles={{
              control: (provided) => ({ ...provided, backgroundColor: 'bg-base', color: 'white' }),
              singleValue: (provided) => ({ ...provided, color: '#db2777' }),
              menu: (provided) => ({ ...provided, backgroundColor: '#3b82f6', color: 'white' }),
              option: (provided, state) => ({
                ...provided,
                backgroundColor: state.isFocused ? '#2563eb' : '#3b82f6',
                color: 'white',
              }),
            }}
          />
        </div>

        {selectedDept && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            <DepartmentTrendChart data={deptTrend || []} department={selectedDept} />
            <StudentList data={students || []} department={selectedDept} />
          </div>
          
          </>
        )}
      </div>
    </div>
  );
}
