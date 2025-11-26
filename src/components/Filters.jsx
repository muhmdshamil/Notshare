export default function Filters({
  departments = [], departmentId, setDepartmentId,
  semesters = [], semesterId, setSemesterId,
  year, setYear,
  query, setQuery,
  onSearch,
}) {
  return (
    <div style={{display:'grid', gridTemplateColumns:'repeat(6, 1fr)', gap:8, margin:'12px 0'}}>
      <select value={departmentId} onChange={e=>setDepartmentId(e.target.value)}>
        <option value="">Department</option>
        {departments.map(d=> <option key={d.id} value={String(d.id)}>{d.name}</option>)}
      </select>
      <select value={semesterId} onChange={e=>setSemesterId(e.target.value)}>
        <option value="">Semesters</option>
        {semesters.map(s=> <option key={s.id} value={String(s.id)}>{s.name} (Y{s.year})</option>)}
      </select>
      <select value={year} onChange={e=>setYear(e.target.value)}>
        <option value="">Year</option>
        <option value="1">1</option>
        <option value="2">2</option>
        <option value="3">3</option>
        <option value="4">4</option>
      </select>
      <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search notes..." />
      <button onClick={onSearch} style={{gridColumn:'span 2'}}>Search</button>
    </div>
  )
}
