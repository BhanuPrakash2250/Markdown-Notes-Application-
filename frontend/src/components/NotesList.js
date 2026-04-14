import React from 'react';

function NotesList({ notes, onSelect, onDelete, search, setSearch }) {
  return (
    <div>
      <input
        placeholder="Search..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ width: '100%', padding: '5px' }}
      />

      {notes.map(note => (
        <div
          key={note.id}
          style={{ marginTop: '10px', border: '1px solid gray', padding: '5px' }}
        >
          <h4 onClick={() => onSelect(note)} style={{ cursor: 'pointer' }}>
            {note.title}
          </h4>
          <button onClick={() => onDelete(note.id)}>Delete</button>
        </div>
      ))}
    </div>
  );
}

export default NotesList;