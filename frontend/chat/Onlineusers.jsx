import { useEffect, useState } from "react";
import axios from "axios";

export default function OnlineTrained({ selectStudent }) {
  const [students, setStudents] = useState([]);

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/students/online-trained", { withCredentials: true })
      .then((res) => setStudents(res.data))
      .catch((err) => console.error(err));
  }, []);

  return (
    <div>
      <h2>Online Trained Students</h2>
      {students.length === 0 && <p>No trained students online.</p>}
      {students.map((s) => (
        <div
          key={s.id}
          style={{ cursor: "pointer", border: "1px solid #ccc", margin: "5px", padding: "5px" }}
          onClick={() => selectStudent(s)}
        >
          {s.username} ({s.email})
        </div>
      ))}
    </div>
  );
}
