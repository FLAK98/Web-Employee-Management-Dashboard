const { useState, useEffect, useRef } = React;

// Initial Mock Data with Hours Worked
const INITIAL_EMPLOYEES = [
  { id: 1, name: "Alice Johnson", role: "Developer", dept: "Engineering", salary: 85000, hours: 42 },
  { id: 2, name: "Bob Smith", role: "Designer", dept: "Design", salary: 72000, hours: 38 },
  { id: 3, name: "Charlie Brown", role: "PM", dept: "Product", salary: 90000, hours: 45 },
  { id: 4, name: "Diana Prince", role: "Developer", dept: "Engineering", salary: 88000, hours: 40 },
  { id: 5, name: "Ethan Hunt", role: "QA Engineer", dept: "Engineering", salary: 65000, hours: 36 },
  { id: 6, name: "Fiona Gallagher", role: "HR Lead", dept: "HR", salary: 70000, hours: 39 }
];

function Dashboard() {
  const [employees, setEmployees] = useState(INITIAL_EMPLOYEES);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: "", role: "", dept: "Engineering", salary: "", hours: "" });

  const itemsPerPage = 4;
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  // Handle Form Input
  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Add / Update Employee (CRUD)
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.role || !formData.salary || !formData.hours) return;

    const payload = {
      ...formData,
      salary: Number(formData.salary),
      hours: Number(formData.hours)
    };

    if (editingId) {
      setEmployees(employees.map(emp => emp.id === editingId ? { ...payload, id: editingId } : emp));
      setEditingId(null);
    } else {
      setEmployees([...employees, { ...payload, id: Date.now() }]);
    }
    setFormData({ name: "", role: "", dept: "Engineering", salary: "", hours: "" });
  };

  // Edit Employee
  const handleEdit = (emp) => {
    setEditingId(emp.id);
    setFormData(emp);
  };

  // Delete Employee (CRUD)
  const handleDelete = (id) => {
    setEmployees(employees.filter(emp => emp.id !== id));
  };

  // Filtered Employees (Search)
  const filteredEmployees = employees.filter(emp => 
    emp.name.toLowerCase().includes(search.toLowerCase()) ||
    emp.role.toLowerCase().includes(search.toLowerCase()) ||
    emp.dept.toLowerCase().includes(search.toLowerCase())
  );

  // Pagination Logic
  const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage) || 1;
  const paginatedEmployees = filteredEmployees.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // Render Bar Chart for Hours Worked
  useEffect(() => {
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    const ctx = chartRef.current.getContext("2d");
    chartInstance.current = new Chart(ctx, {
      type: "bar",
      data: {
        labels: employees.map(emp => emp.name.split(" ")[0]), // First name for clean labels
        datasets: [{
          label: "Weekly Hours Worked",
          data: employees.map(emp => emp.hours),
          backgroundColor: "#2563eb",
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          y: {
            beginAtZero: true,
            title: { display: true, text: "Hours" }
          }
        }
      }
    });
  }, [employees]);

  // KPI Calculations
  const totalHours = employees.reduce((acc, e) => acc + (e.hours || 0), 0);
  const avgHours = employees.length ? (totalHours / employees.length).toFixed(1) : 0;

  return (
    <div className="container">
      <header>
        <h1>Employee Dashboard</h1>
      </header>

      {/* KPI Metrics */}
      <div className="kpi-container">
        <div className="kpi-card">
          <h3>Total Employees</h3>
          <p>{employees.length}</p>
        </div>
        <div className="kpi-card">
          <h3>Total Hours Worked</h3>
          <p>{totalHours} hrs</p>
        </div>
        <div className="kpi-card">
          <h3>Avg. Hours / Emp</h3>
          <p>{avgHours} hrs</p>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Chart Section - Hours Worked */}
        <div className="card">
          <h3>Hours Worked per Employee</h3>
          <div style={{ height: "220px", marginTop: "15px" }}>
            <canvas ref={chartRef}></canvas>
          </div>
        </div>

        {/* Add / Edit Form */}
        <div className="card">
          <h3>{editingId ? "Edit Employee" : "Add Employee"}</h3>
          <form onSubmit={handleSubmit} style={{ marginTop: "15px" }}>
            <div className="form-grid">
              <input type="text" name="name" placeholder="Full Name" value={formData.name} onChange={handleInputChange} required />
              <input type="text" name="role" placeholder="Role" value={formData.role} onChange={handleInputChange} required />
              <select name="dept" value={formData.dept} onChange={handleInputChange}>
                <option value="Engineering">Engineering</option>
                <option value="Design">Design</option>
                <option value="Product">Product</option>
                <option value="HR">HR</option>
              </select>
              <input type="number" name="salary" placeholder="Salary ($)" value={formData.salary} onChange={handleInputChange} required />
              <input type="number" name="hours" placeholder="Hours Worked" value={formData.hours} onChange={handleInputChange} required />
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <button type="submit">{editingId ? "Update" : "Save"}</button>
              {editingId && (
                <button 
                  type="button" 
                  className="secondary" 
                  onClick={() => { 
                    setEditingId(null); 
                    setFormData({ name: "", role: "", dept: "Engineering", salary: "", hours: "" }); 
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Table with Search & Pagination */}
      <div className="card">
        <div className="controls">
          <input 
            type="text" 
            placeholder="Search by name, role, dept..." 
            value={search} 
            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }} 
            style={{ width: "300px" }}
          />
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Role</th>
                <th>Department</th>
                <th>Salary</th>
                <th>Hours Worked</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedEmployees.length > 0 ? (
                paginatedEmployees.map((emp) => (
                  <tr key={emp.id}>
                    <td>{emp.name}</td>
                    <td>{emp.role}</td>
                    <td>{emp.dept}</td>
                    <td>${emp.salary.toLocaleString()}</td>
                    <td>{emp.hours} hrs</td>
                    <td>
                      <button style={{ marginRight: "5px" }} onClick={() => handleEdit(emp)}>Edit</button>
                      <button className="danger" onClick={() => handleDelete(emp.id)}>Delete</button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" style={{ textAlign: "center", color: "#6b7280" }}>No employees found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        <div className="pagination">
          <span>Page {currentPage} of {totalPages}</span>
          <div className="pagination-btns">
            <button className="secondary" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>Prev</button>
            <button className="secondary" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<Dashboard />);