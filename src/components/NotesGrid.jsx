export default function NotesGrid({ notes = [] }) {
  if (!notes.length) return (
    <article className="card" style={{gridColumn:'1 / -1', textAlign:'center', color:'#666'}}>No notes found</article>
  )
  return (
    <div style={{display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:16}}>
      {notes.map(n => (
        <article key={n.id} className="card" style={{border:'1px solid #eee', borderRadius:8, padding:12}}>
          <h3 style={{marginTop:0}}>{n.title}</h3>
          <p>{n.description}</p>
          <div style={{fontSize:12, color:'#555'}}>{n.department_name} • {n.semester_name} • Y{n.year} • by {n.teacher_name}</div>
          <a href={n.file_url} target="_blank" rel="noreferrer" style={{marginTop:8, display:'inline-block'}}>Open</a>
        </article>
      ))}
    </div>
  )
}
