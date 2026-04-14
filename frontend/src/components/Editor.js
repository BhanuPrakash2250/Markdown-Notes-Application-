import React from 'react';

function Editor({ note, setNote }) {
  return (
    <div>
      <input
        placeholder="Title"
        value={note.title}
        onChange={(e) => setNote({ ...note, title: e.target.value })}
        style={{ width: '100%', padding: '8px', marginBottom: '10px' }}
      />

      <textarea
        placeholder="Write Markdown..."
        value={note.content}
        onChange={(e) => setNote({ ...note, content: e.target.value })}
        style={{ width: '100%', height: '80%', padding: '10px' }}
      />
    </div>
  );
}

export default Editor;