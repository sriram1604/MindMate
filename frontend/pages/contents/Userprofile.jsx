import React, { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { baseurl } from "../../constants/Url";
import { useNavigate, useParams } from "react-router-dom";

export default function UserProfile({isAdmin}) {

    const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(null);
  const role = localStorage.getItem("role"); 
  console.log(isAdmin);
  const navigate = useNavigate();
  
useEffect(() => {
  
  const url =
    role === "admin"
      ? `${baseurl}/api/admin/profile/${id}`
      : `${baseurl}/api/user/profile`;

  fetch(url, {
    method: "GET",
    credentials: "include", 
  })
    .then((res) => {
      if (!res.ok) throw new Error("Network response was not ok");
      return res.json();
    })
    .then((data) => setProfile(data))
    .catch((err) => console.error("Fetch error:", err));
}, [id, role]);


  if (!profile) return <div>Loading...</div>;

  // Prepare trend data only for admin/counsellor
  let trendData = [];
  if (role === "admin" || role === "counsellor") {
    trendData = Object.keys(profile.scores).map((month) => {
      const scores = profile.scores[month];
      const avg_marks =
        scores.reduce((a, b) => a + b.marks, 0) / scores.length;
      const active_percentage = (scores.length / scores.length) * 100;
      return {
        month,
        avg_marks: parseFloat(avg_marks.toFixed(2)),
        active_percentage,
      };
    });
  }

  const openModal = (month) => setSelectedMonth(month);
  const closeModal = () => setSelectedMonth(null);
  

  return (
    <div className="p-6 space-y-8 max-w-6xl mx-auto">
      <button
        onClick={() => navigate(-1)}
        className="px-6 py-3 mb-4 bg-secondary text-white font-semibold rounded-lg shadow-lg transform transition-transform duration-500 hover:scale-110"
      >
        &larr; Back
      </button>
    
      <div className="bg-white shadow-2xl rounded-3xl p-8 flex flex-col items-center space-y-6">
        <div className="relative">
          <img
            src={profile.profileimg || `/assets/botProfiles/2.png`}
            alt="profile"
            className="w-36 h-36 rounded-full object-cover border-4 border-indigo-500"
          />
          <div className="absolute -bottom-2 -right-2 bg-red-500 text-white rounded-full px-3 py-1 flex items-center shadow-lg">
            <span className="mr-1 text-sm font-semibold">🔥</span>
            <span className="font-semibold text-sm">{profile.streaks}</span>
          </div>
        </div>
        <div className="text-center space-y-1">
          <h2 className="text-2xl font-bold">{profile.username}</h2>
          <p><span className="font-semibold">Roll No:</span> {profile.rollno}</p>
          <p><span className="font-semibold">Department:</span> {profile.department}</p>
          <p><span className="font-semibold">College:</span> {profile.collegename}</p>
          <p><span className="font-semibold">Email:</span> {profile.email}</p>
          <p><span className="font-semibold">Mobile:</span> {profile.mobilenumber}</p>
          <p><span className="font-semibold">Age:</span> {profile.age}</p>
        </div>
      </div>

      {/* === Trend Chart === */}
      {(role === "admin" || role === "counsellor") && (
        <div className="bg-white p-6 rounded-2xl shadow">
          <h3 className="text-xl font-semibold mb-4">Monthly Performance Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="avg_marks" stroke="#8884d8" name="Avg Marks" />
              <Line type="monotone" dataKey="active_percentage" stroke="#82ca9d" name="Active %" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* === Monthly Scores Buttons === */}
      {(role === "admin" || role === "counsellor") && (
        <div className="bg-white p-6 rounded-2xl shadow">
          <h3 className="text-xl font-semibold mb-4">Detailed Scores</h3>
          <div className="flex flex-wrap gap-2">
            {Object.keys(profile.scores).map((month) => (
              <button
                key={month}
                className="bg-indigo-100 hover:bg-indigo-200 px-4 py-2 rounded shadow text-sm font-medium"
                onClick={() => openModal(month)}
              >
                {month}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* === Modal === */}
      {selectedMonth && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-11/12 md:w-2/3 max-h-[80vh] overflow-y-auto shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-lg font-semibold">{selectedMonth} Scores</h4>
              <button className="btn btn-sm btn-outline" onClick={closeModal}>Close</button>
            </div>
            <table className="table w-full text-center">
              <thead className="bg-gray-200 sticky top-0">
                <tr>
                  <th>#</th>
                  <th>Marks</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {profile.scores[selectedMonth].map((s, i) => (
                  <tr key={i}>
                    <td>{i + 1}</td>
                    <td className="font-bold">{s.marks}</td>
                    <td>{new Date(s.date).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-4 text-right font-semibold text-lg">
              Latest Marks:<span className={`${profile.latest_marks >= 19 ? `text-red-500` : `text-green-400`}`}>{profile.latest_marks}</span> 
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
