import { useEffect, useState } from 'react';
import { createStudent, deleteStudent, getStudents, updateStudent } from '../services/apiendpoints';
import '../App.css';
import '../index.css';

const initialForm = {
  name: '',
  age: '',
  grade: '',
  mobile_No: '',
};

function Home() {
  const [students, setStudents] = useState([]);
  const [formData, setFormData] = useState(initialForm);
  const [editingId, setEditingId] = useState('');
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const filteredStudents = students.filter((student) => {
    const query = searchText.trim().toLowerCase();
    if (!query) {
      return true;
    }

    return (
      student.name.toLowerCase().includes(query) ||
      student.grade.toLowerCase().includes(query) ||
      student.mobile_No.toLowerCase().includes(query)
    );
  });

  async function fetchStudents() {
    setLoading(true);
    setError('');
    try {
      const data = await getStudents();
      setStudents(data);
    } catch (err) {
      setError(err.message || 'Unable to load students');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchStudents();
  }, []);

  function handleInputChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function resetForm() {
    setFormData(initialForm);
    setEditingId('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    try {
      const payload = {
        ...formData,
        age: Number(formData.age),
      };

      if (editingId) {
        await updateStudent(editingId, payload);
      } else {
        await createStudent(payload);
      }

      resetForm();
      fetchStudents();
    } catch (err) {
      setError(err.message || 'Unable to save student');
    }
  }

  function startEdit(student) {
    setEditingId(student._id);
    setFormData({
      name: student.name,
      age: String(student.age),
      grade: student.grade,
      mobile_No: student.mobile_No,
    });
  }

  async function handleDelete(id) {
    setError('');
    try {
      await deleteStudent(id);
      if (editingId === id) {
        resetForm();
      }
      fetchStudents();
    } catch (err) {
      setError(err.message || 'Unable to delete student');
    }
  }

  return (
    <main className="container">
      <section className="hero">
        <h1>Student Management System</h1>
        <p>Add, update, view, and remove student records from one dashboard.</p>
        <div className="feature-pills">
          <span>Create</span>
          <span>Read</span>
          <span>Search</span>
          <span>Delete</span>
        </div>
      </section>

      <section className="card">
        <h2>{editingId ? 'Update Student' : 'Add Student'}</h2>
        <form className="form-grid" onSubmit={handleSubmit}>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="Student name"
            required
          />
          <input
            type="number"
            name="age"
            value={formData.age}
            onChange={handleInputChange}
            placeholder="Age"
            min="1"
            required
          />
          <input
            type="text"
            name="grade"
            value={formData.grade}
            onChange={handleInputChange}
            placeholder="Grade"
            required
          />
          <input
            type="text"
            name="mobile_No"
            value={formData.mobile_No}
            onChange={handleInputChange}
            placeholder="Mobile number"
            required
          />

          <div className="form-actions">
            <button type="submit">{editingId ? 'Update' : 'Create'}</button>
            {editingId && (
              <button type="button" onClick={resetForm} className="secondary-btn">
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="card">
        <div className="list-head">
          <h2>Students</h2>
          <div className="list-tools">
            <input
              type="text"
              placeholder="Search by name, grade, mobile"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              className="search-input"
            />
            <button type="button" onClick={fetchStudents} className="secondary-btn">
              Refresh
            </button>
          </div>
        </div>

        {error && <p className="error-text">{error}</p>}
        {loading ? <p>Loading...</p> : null}

        {!loading && students.length === 0 ? (
          <p>No students found. Create one above, then Read/Search/Delete from this table.</p>
        ) : null}

        {!loading && students.length > 0 && filteredStudents.length === 0 ? (
          <p>No results for your search.</p>
        ) : null}

        {!loading && filteredStudents.length > 0 ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Age</th>
                  <th>Grade</th>
                  <th>Mobile</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student) => (
                  <tr key={student._id}>
                    <td>{student.name}</td>
                    <td>{student.age}</td>
                    <td>{student.grade}</td>
                    <td>{student.mobile_No}</td>
                    <td className="actions-cell">
                      <button type="button" onClick={() => startEdit(student)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(student._id)}
                        className="danger-btn"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </main>
  );
}

export default Home;
