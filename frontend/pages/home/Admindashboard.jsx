import { useEffect, useState } from "react";
import { baseurl } from "../../constants/Url.jsx";
import { FaUserGraduate, FaUserMd, FaClipboardList, FaTrash } from "react-icons/fa";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import LoadingScreen from "../../src/comps/Loadingscreen.jsx";
import Dashboard from "../../admin/stats/Dashboard.jsx";

export default function AdminDashboard() {
  
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ students: 0, doctors: 0, appointments: 0 });
  const [activeTab, setActiveTab] = useState("students");
  const [students, setStudents] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);

  const [showConfirm, setShowConfirm] = useState(false);
  const [deleteInfo, setDeleteInfo] = useState({ type: "", id: null });
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDept, setSelectedDept] = useState("");
  const [marksRange, setMarksRange] = useState("all");

  const [searchQuery, setSearchQuery] = useState("");
  const [doctorFilter, setDoctorFilter] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${baseurl}/api/admin/dashboard`, { credentials: "include" });
        if (!res.ok) throw new Error("Failed to fetch dashboard data");
        const data = await res.json();
        setStats(data.stats || { students: 0, doctors: 0, appointments: 0 });
        setStudents(data.students || []);
        setDoctors(data.doctors || []);
        setAppointments(data.appointments || []);
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchData, 2500);
    return () => clearTimeout(timer);
  }, []);

  const statusColors = {
    completed: "badge badge-success",
    cancelled: "badge badge-error",
    pending: "badge badge-warning",
  };

  const handleDelete = async () => {
    if (!deleteInfo.id || !deleteInfo.type) return;

    try {
      let url = "";
      if (deleteInfo.type === "student") url = `${baseurl}/api/admin/students/${deleteInfo.id}`;
      if (deleteInfo.type === "doctor") url = `${baseurl}/api/admin/doctors/${deleteInfo.id}`;
      if (deleteInfo.type === "appointment") url = `${baseurl}/api/admin/appointment/${deleteInfo.id}`;

      const res = await fetch(url, { method: "DELETE", credentials: "include" });
      if (!res.ok) throw new Error("Failed to delete");

      if (deleteInfo.type === "student") setStudents((prev) => prev.filter((s) => s.id !== deleteInfo.id));
      if (deleteInfo.type === "doctor") setDoctors((prev) => prev.filter((d) => d.id !== deleteInfo.id));
      if (deleteInfo.type === "appointment") setAppointments((prev) => prev.filter((a) => a.id !== deleteInfo.id));

      setShowConfirm(false);
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const handleLogout = async () => {
    try {
      const res = await fetch(`${baseurl}/api/auth/logout`, { method: "GET", credentials: "include" });
      if (!res.ok) throw new Error("Logout failed");

      queryClient.invalidateQueries({ queryKey: ["authUser"] });
      navigate("/login");
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <LoadingScreen />;

  
  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      searchTerm === "" ||
      s.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.rollno?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.department?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesDept = selectedDept === "" || s.department === selectedDept;

    const matchesMarks =
      marksRange === "all" ||
      (marksRange === "low" && s.marks <= 10) ||
      (marksRange === "medium" && s.marks >= 11 && s.marks <= 18) ||
      (marksRange === "high" && s.marks >= 19);

    return matchesSearch && matchesDept && matchesMarks;
  });

  // === FILTERED DOCTORS ===
  const filteredDoctors = doctors.filter(
    (d) =>
      searchQuery === "" ||
      d.doctor_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // === FILTERED APPOINTMENTS ===
  const filteredAppointments = appointments.filter(
    (a) =>
      (searchQuery === "" ||
        a.student_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.doctor_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.appointment_reason.toLowerCase().includes(searchQuery.toLowerCase())) &&
      (doctorFilter === "" || a.doctor_name === doctorFilter)
  );

  return (
    <div className="min-h-screen bg-base-100 p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-primary">Admin Dashboard</h1>
        <button className="btn btn-outline btn-error" onClick={handleLogout}>Logout</button>
      </div>

      <Dashboard />

      {/* Stats Cards */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <div className="card bg-indigo-100 shadow-md">
          <div className="card-body flex items-center gap-4">
            <FaUserGraduate className="text-4xl text-indigo-600" />
            <div>
              <p className="text-gray-600">Total Students</p>
              <h2 className="text-xl font-bold text-black">{stats.students}</h2>
            </div>
          </div>
        </div>
        <div className="card bg-green-100 shadow-md">
          <div className="card-body flex items-center gap-4">
            <FaUserMd className="text-4xl text-green-600" />
            <div>
              <p className="text-gray-600">Total Counsellors</p>
              <h2 className="text-xl font-bold text-black">{stats.doctors}</h2>
            </div>
          </div>
        </div>
        <div className="card bg-red-100 shadow-md">
          <div className="card-body flex items-center gap-4">
            <FaClipboardList className="text-4xl text-red-600" />
            <div>
              <p className="text-gray-600">Appointments</p>
              <h2 className="text-xl font-bold text-black">{stats.appointments}</h2>
            </div>
          </div>
        </div>
      </div>

     
      <div className="tabs mb-4">
        {["students", "doctors", "appointments", "emergency"].map((tab) => (
          <a
            key={tab}
            className={`tab tab-bordered ${activeTab === tab ? "tab-active" : ""}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </a>
        ))}
      </div>

      {/* Filters */}
      {(activeTab === "students" || activeTab === "emergency") && (
        <div className="flex flex-wrap gap-4 mb-4 items-center">
          <input
            type="text"
            placeholder="Search by name, roll no, email..."
            className="input input-bordered w-full md:w-1/3"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <select
            className="select select-bordered"
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
          >
            <option value="">All Departments</option>
            {[...new Set(students.map((s) => s.department))].map((dept) => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
          <select
            className="select select-bordered"
            value={marksRange}
            onChange={(e) => setMarksRange(e.target.value)}
          >
            <option value="all">All Marks</option>
            <option value="low">0 - 10 (Low)</option>
            <option value="medium">11 - 18 (Medium)</option>
            <option value="high">19+ (High)</option>
          </select>
        </div>
      )}

      {activeTab === "doctors" && (
        <input
          type="text"
          placeholder={`Search in doctors`}
          className="input input-bordered w-full max-w-xs mb-4"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      )}

      {activeTab === "appointments" && (
        <select
          className="select select-bordered mb-4"
          value={doctorFilter}
          onChange={(e) => setDoctorFilter(e.target.value)}
        >
          <option value="">All Doctors</option>
          {[...new Set(appointments.map((a) => a.doctor_name))].map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
      )}

      {/* Tables */}
      <div className="overflow-x-auto bg-base-200 rounded-xl shadow max-h-[500px] overflow-y-auto">
        {activeTab === "students" && (
          <table className="table w-full">
            <thead className="bg-primary text-white sticky top-0 z-10">
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Roll No</th>
                <th>Email</th>
                <th>College</th>
                <th>Department</th>
                <th>Marks</th>
                <th>Action</th>
                <th>Profiles</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((s) => (
                <tr key={s.id}>
                  <td>{s.id}</td>
                  <td>{s.username}</td>
                  <td>{s.rollno}</td>
                  <td>{s.email}</td>
                  <td>{s.collegename}</td>
                  <td>{s.department}</td>
                  <td className={`${s.marks <= 10 ? "text-green-400" : s.marks <= 18 ? "text-yellow-500" : "text-red-500"} font-bold`}>{s.marks}</td>
                  <td>
                    <button className="btn btn-sm btn-error" onClick={() => { setDeleteInfo({ type: "student", id: s.id }); setShowConfirm(true); }}>
                      <FaTrash />
                    </button>
                  </td>
                  <td>
                    <button
                      className="btn btn-sm btn-primary"
                      onClick={() => navigate(`/admin/userprofile/${s.id}`)}
                    >
                      View Profile
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeTab === "doctors" && (
          <table className="table w-full">
            <thead className="bg-primary text-white sticky top-0 z-10">
              <tr>
                <th>ID</th>
                <th>Counsellor Name</th>
                <th>Email</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredDoctors.map((d) => (
                <tr key={d.id}>
                  <td>{d.id}</td>
                  <td>{d.doctor_name}</td>
                  <td>{d.email}</td>
                  <td>
                    <button className="btn btn-sm btn-error" onClick={() => { setDeleteInfo({ type: "doctor", id: d.id }); setShowConfirm(true); }}>
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeTab === "appointments" && (
          <table className="table w-full">
            <thead className="bg-primary text-white sticky top-0 z-10">
              <tr>
                <th>ID</th>
                <th>Student</th>
                <th>Doctor</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredAppointments.map((a) => (
                <tr key={a.id}>
                  <td>{a.id}</td>
                  <td>{a.student_name}</td>
                  <td>{a.doctor_name}</td>
                  <td>{a.appointment_reason}</td>
                  <td><span className={statusColors[a.appointment_status]}>{a.appointment_status === "completed" ? "Approved" : a.appointment_status}</span></td>
                  <td>
                    <button className="btn btn-sm btn-error" onClick={() => { setDeleteInfo({ type: "appointment", id: a.id }); setShowConfirm(true); }}>
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeTab === "emergency" && (
          <table className="table w-full">
            <thead className="bg-red-500 text-white sticky top-0 z-10">
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Roll No</th>
                <th>Email</th>
                <th>College</th>
                <th>Department</th>
                <th>Marks</th>
              </tr>
            </thead>
            <tbody>
              {students.filter((s) => s.marks > 18).length > 0 ? (
                students.filter((s) => s.marks > 18).map((s) => (
                  <tr key={s.id} className="bg-red-100">
                    <td>{s.id}</td>
                    <td>{s.username}</td>
                    <td>{s.rollno}</td>
                    <td>{s.email}</td>
                    <td>{s.collegename}</td>
                    <td>{s.department}</td>
                    <td className="text-red-600 font-bold">{s.marks}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="text-center text-gray-500">No students above 18 marks</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      
      {showConfirm && (
        <div className="fixed inset-0 bg-black/20 flex items-center justify-center z-50">
          <div className="bg-base-100 p-6 rounded-lg shadow-lg w-80">
            <h2 className="text-lg font-bold mb-4 text-center text-secondary">Are you sure?</h2>
            <div className="flex justify-between">
              <button className="btn btn-outline" onClick={() => setShowConfirm(false)}>Cancel</button>
              <button className="btn btn-error" onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
