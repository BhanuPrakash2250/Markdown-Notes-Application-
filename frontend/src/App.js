import React, { useEffect, useState } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import './App.css';

const API = 'http://localhost:5000';

function App() {
  const [notes, setNotes] = useState([]);
  const [current, setCurrent] = useState({ title: '', content: '' });
  const [id, setId] = useState(null);
  const [tag, setTag] = useState('');
  const [dark, setDark] = useState(false);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  // 🔐 AUTH
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false);

  useEffect(() => {
    if (token) fetchNotes();
  }, [token]);

  // LOGIN
  const login = async () => {
    if (!username || !password) return alert("Enter username & password");

    try {
      const res = await axios.post(API + '/login', { username, password });
      localStorage.setItem("token", res.data.token);
      setToken(res.data.token);
    } catch (err) {
      alert(err.response?.data?.error || "Login failed");
    }
  };

  // REGISTER
  const register = async () => {
    if (!username || !password) return alert("Enter username & password");

    try {
      await axios.post(API + '/register', { username, password });
      alert("User created! Now login");
      setIsRegister(false);
    } catch (err) {
      alert(err.response?.data?.error || "User already exists");
    }
  };

  // LOGOUT
  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
  };

  // FETCH NOTES
  const fetchNotes = async () => {
    try {
      setLoading(true);
      const res = await axios.get(API + '/notes', {
        headers: { Authorization: token }
      });
      setNotes(res.data);
    } catch (err) {
      console.error("Fetch error", err);
    } finally {
      setLoading(false);
    }
  };

  // AUTO SAVE
  useEffect(() => {
    if (!current.title.trim() && !current.content.trim()) return;

    const timer = setTimeout(() => {
      saveNote();
    }, 800);

    return () => clearTimeout(timer);
  }, [current]);

  // SAVE NOTE
  const saveNote = async () => {
    if (!current.title.trim() || !current.content.trim()) return;

    try {
      if (id) {
        await axios.put(API + '/notes/' + id, { ...current, tag }, {
          headers: { Authorization: token }
        });
      } else {
        const res = await axios.post(API + '/notes', { ...current, tag }, {
          headers: { Authorization: token }
        });
        setId(res.data.id);
      }
      fetchNotes();
    } catch (err) {
      console.error("Save error", err);
    }
  };

  // SELECT NOTE
  const selectNote = (note) => {
    setCurrent(note);
    setId(note.id);
    setTag(note.tag || '');
  };

  // DELETE NOTE
  const deleteNote = async (noteId) => {
    try {
      await axios.delete(API + '/notes/' + noteId, {
        headers: { Authorization: token }
      });
      fetchNotes();
    } catch (err) {
      console.error("Delete error", err);
    }
  };

  // SEARCH FILTER
  const filteredNotes = notes.filter(n =>
    n.title.toLowerCase().includes(search.toLowerCase()) ||
    n.content.toLowerCase().includes(search.toLowerCase()) ||
    (n.tag && n.tag.toLowerCase().includes(search.toLowerCase()))
  );

  // 🔐 LOGIN / REGISTER UI
  if (!token) {
    return (
      <div style={{ padding: '40px', maxWidth: '300px', margin: 'auto' }}>
        <h2>{isRegister ? "Register" : "Login"}</h2>

        <input placeholder="Username" onChange={(e) => setUsername(e.target.value)} />
        <input type="password" placeholder="Password" onChange={(e) => setPassword(e.target.value)} />

        {isRegister ? (
          <button onClick={register}>Register</button>
        ) : (
          <button onClick={login}>Login</button>
        )}

        <p style={{ color: 'blue', cursor: 'pointer' }} onClick={() => setIsRegister(!isRegister)}>
          {isRegister ? "Already have account? Login" : "New user? Register"}
        </p>
      </div>
    );
  }

  return (
    <div className={`container ${dark ? 'dark' : ''}`}>

      {/* Sidebar */}
      <div className="sidebar">

        <h3>My Notes</h3>

        <button onClick={() => setDark(!dark)}>
          {dark ? 'Light Mode' : 'Dark Mode'}
        </button>

        <button onClick={logout}>Logout</button>

        <button onClick={() => {
          setCurrent({ title: '', content: '' });
          setId(null);
          setTag('');
        }}>
          New Note
        </button>

        <input placeholder="Search..." onChange={(e) => setSearch(e.target.value)} />

        {loading && <p>Loading...</p>}

        {filteredNotes.map(note => (
          <div
            key={note.id}
            className="note-card"
            style={{
              border: id === note.id ? '2px solid #4f46e5' : '1px solid #ddd'
            }}
          >
            <h4 onClick={() => selectNote(note)}>{note.title}</h4>

            {note.tag && <p style={{ color: 'blue' }}>#{note.tag}</p>}

            <p style={{ fontSize: '12px', color: 'gray' }}>
              {new Date(note.updated_at).toLocaleString()}
            </p>

            <button onClick={() => deleteNote(note.id)}>Delete</button>
          </div>
        ))}

        {filteredNotes.length === 0 && !loading && <p>No notes found</p>}
      </div>

      {/* Editor */}
      <div className="main">
        <input
          placeholder="Enter title..."
          value={current.title}
          onChange={(e) => setCurrent({ ...current, title: e.target.value })}
        />

        <input
          placeholder="Tag"
          value={tag}
          onChange={(e) => setTag(e.target.value)}
        />

        <textarea
          placeholder="Write Markdown..."
          value={current.content}
          onChange={(e) => setCurrent({ ...current, content: e.target.value })}
        />
      </div>

      {/* Preview */}
      <div className="preview">
        <h3>Preview</h3>

        {!current.content && <p>Start typing...</p>}

        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {current.content}
        </ReactMarkdown>
      </div>

    </div>
  );
}

export default App;