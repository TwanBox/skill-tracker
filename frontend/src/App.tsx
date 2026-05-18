import React, { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import './App.css';

interface Employee {
  id: number;
  name: string;
}

interface Skill {
  id: number;
  name: string;
}

interface Assessment {
  id: number;
  employee: Employee;
  skill: Skill;
  score: number;
  date: string;
}

interface GraphQLError {
  message: string;
}

interface GraphQLResponse<T> {
  data?: T;
  errors?: GraphQLError[];
}

const API_URL = process.env.REACT_APP_API_URL ?? 'http://localhost:8000/graphql/';

const FETCH_ALL = `
  query FetchAll {
    allEmployees { id name }
    allSkills { id name }
    allAssessments {
      id
      employee { id name }
      skill { id name }
      score
      date
    }
  }
`;

const ADD_ASSESSMENT = `
  mutation AddAssessment($employeeId: Int!, $skillId: Int!, $score: Int!, $date: Date!) {
    addAssessment(employeeId: $employeeId, skillId: $skillId, score: $score, date: $date) {
      assessment {
        id
        employee { id name }
        skill { id name }
        score
        date
      }
    }
  }
`;

async function graphql<T>(query: string, variables?: Record<string, unknown>): Promise<T> {
  const response = await axios.post<GraphQLResponse<T>>(API_URL, { query, variables });
  if (response.data.errors?.length) {
    throw new Error(response.data.errors.map(e => e.message).join('; '));
  }
  if (!response.data.data) {
    throw new Error('No data returned from server.');
  }
  return response.data.data;
}

type Banner = { kind: 'success' | 'error'; text: string } | null;

const todayISO = () => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

function App() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<number | ''>('');
  const [selectedSkill, setSelectedSkill] = useState<number | ''>('');
  const [score, setScore] = useState<number | ''>('');
  const [date, setDate] = useState<string>(todayISO());
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [banner, setBanner] = useState<Banner>(null);

  const fetchData = useCallback(async () => {
    try {
      const data = await graphql<{
        allEmployees: Employee[];
        allSkills: Skill[];
        allAssessments: Assessment[];
      }>(FETCH_ALL);
      setEmployees(data.allEmployees);
      setSkills(data.allSkills);
      setAssessments(data.allAssessments);
    } catch (err) {
      setBanner({ kind: 'error', text: err instanceof Error ? err.message : 'Failed to load data.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const averageMap = useMemo(() => {
    const sums = new Map<string, { sum: number; count: number }>();
    for (const a of assessments) {
      const key = `${a.employee.id}-${a.skill.id}`;
      const current = sums.get(key);
      if (current) {
        current.sum += a.score;
        current.count += 1;
      } else {
        sums.set(key, { sum: a.score, count: 1 });
      }
    }
    const averages = new Map<string, number>();
    sums.forEach(({ sum, count }, key) => averages.set(key, sum / count));
    return averages;
  }, [assessments]);

  const handleSelectNumber = (setter: (v: number | '') => void) =>
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      setter(e.target.value === '' ? '' : Number(e.target.value));
    };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedEmployee === '' || selectedSkill === '' || score === '' || !date) {
      setBanner({ kind: 'error', text: 'Please fill in all fields.' });
      return;
    }

    setSubmitting(true);
    try {
      await graphql(ADD_ASSESSMENT, {
        employeeId: selectedEmployee,
        skillId: selectedSkill,
        score,
        date,
      });
      await fetchData();
      setSelectedEmployee('');
      setSelectedSkill('');
      setScore('');
      setDate(todayISO());
      setBanner({ kind: 'success', text: 'Assessment added.' });
    } catch (err) {
      setBanner({ kind: 'error', text: err instanceof Error ? err.message : 'Failed to add assessment.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Skill Tracker</h1>
      </header>

      <main className="container">
        {banner && (
          <div className={`banner banner-${banner.kind}`} role="status">
            <span>{banner.text}</span>
            <button type="button" className="banner-close" onClick={() => setBanner(null)} aria-label="Dismiss">×</button>
          </div>
        )}

        <section className="matrix-section">
          <h2>Skills Matrix</h2>
          {loading ? (
            <p className="loading">Loading…</p>
          ) : (
            <div className="matrix-container">
              <table className="skills-matrix">
                <thead>
                  <tr>
                    <th className="employee-header">Employee</th>
                    {skills.map(skill => (
                      <th key={skill.id}>{skill.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {employees.map(employee => (
                    <tr key={employee.id}>
                      <td className="employee-name">{employee.name}</td>
                      {skills.map(skill => {
                        const avg = averageMap.get(`${employee.id}-${skill.id}`) ?? null;
                        const isLow = avg !== null && avg < 3;
                        return (
                          <td
                            key={`${employee.id}-${skill.id}`}
                            className={isLow ? 'low-score' : ''}
                          >
                            {avg !== null ? (
                              <div className="score-cell">
                                {isLow && <span className="warning-icon" aria-label="below threshold">⚠️</span>}
                                <span className="score-value">{avg.toFixed(1)}</span>
                              </div>
                            ) : (
                              <span className="no-data">—</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="form-section">
          <h2>Add Assessment</h2>
          <form onSubmit={handleSubmit} className="assessment-form">
            <div className="form-group">
              <label htmlFor="employee">Employee:</label>
              <select
                id="employee"
                value={selectedEmployee}
                onChange={handleSelectNumber(setSelectedEmployee)}
                required
              >
                <option value="">Select Employee</option>
                {employees.map(emp => (
                  <option key={emp.id} value={emp.id}>{emp.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="skill">Skill:</label>
              <select
                id="skill"
                value={selectedSkill}
                onChange={handleSelectNumber(setSelectedSkill)}
                required
              >
                <option value="">Select Skill</option>
                {skills.map(skill => (
                  <option key={skill.id} value={skill.id}>{skill.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="score">Score (1-5):</label>
              <select
                id="score"
                value={score}
                onChange={handleSelectNumber(setScore)}
                required
              >
                <option value="">Select Score</option>
                {[1, 2, 3, 4, 5].map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="date">Date:</label>
              <input
                type="date"
                id="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="submit-btn" disabled={submitting}>
              {submitting ? 'Adding…' : 'Add Assessment'}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}

export default App;
