import api from "../api";
import { ACCESS_TOKEN } from "../constants";
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import "../styles/Banner.css";
import "../styles/Forum.css";

function ForumModule() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");

  const { classId, moduleId } = useParams();

  const [notes, setNotes] = useState([]);

  // track selected note and unsaved edits
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [updatedTitle, setUpdatedTitle] = useState("");
  const [updatedContent, setUpdatedContent] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);

  // read signed-in user ID, show Edit on their own notes
  let currentUserId = null;

  try {
    const token = localStorage.getItem(ACCESS_TOKEN);
    if (token) {
      const decoded = jwtDecode(token);
      currentUserId = Number(decoded.user_id);
    }
  } catch (error) {
    currentUserId = null;
  }

  const getNotes = () => {
    api
      .get(`/api/public/modules/${moduleId}/notes/`)
      .then((res) => setNotes(res.data))
      .catch((err) => console.log(err));
  };
  // save note edits; refresh forum notes after successful update
  const updateNote = (noteId, updatedTitle, updatedContent) => {
    return api
      .put(`/api/notes/update/${noteId}/`, {
        title: updatedTitle,
        content: updatedContent,
      })
      .then((res) => {
        getNotes();
        return res.data;
      });
  };
  useEffect(() => {getNotes();}, [])

  const filteredNotes = notes.filter((note) =>
    note.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // start editing selected note using saved title / content
  const startEditing = (note) => {
    setEditingNoteId(note.id);
    setUpdatedTitle(note.title);
    setUpdatedContent(note.content);
    setError(null);
  };

  // save edits, keep draft open on failed update
  const saveEdits = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);

    try {
      await updateNote(editingNoteId, updatedTitle, updatedContent);
      setEditingNoteId(null);
    } catch (error) {
      setError("Failed to update note.");
    } finally {
      setIsSaving(false);
    }
  };

  // cancel editing,clear draft and reset editing state
  const cancelEditing = () => {
    setEditingNoteId(null);
    setUpdatedTitle("");
    setUpdatedContent("");
    setError(null);
  };

  return (
    <div>
      <header className="banner" >
        <h1>NoteBinder</h1>
        <div className="header-actions">
          <span className="page-title">Notes</span>
          <button type="button" className="home-button" onClick={() => navigate("/home")}>
              Home
          </button>
          <button type="button" className="forum-button" onClick={() => navigate(`/forum/class/${classId}`)}>
              Modules
          </button>
          <button type="button" className="logout-button"onClick={() => navigate("/logout")}>
              Logout
          </button>
        </div>
      </header>

      <div className="forum">
        <aside className="forum-left-panel">
          <h3>Notes</h3>
          <input
            type="text"
            placeholder="Search for notes"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <div className="class-search-list">
            {filteredNotes.map((note) => (
            <div
              key={note.id}
              className="class-search-item"
            >
              <h3>{note.title}</h3>
            </div>
            ))}
          </div>
        </aside>

        <main className="forum-content">
          <div className="public-class-grid">
            {filteredNotes.map((note) => (
            <div
              key={note.id}
              className="class-card"
            >
              <h3>{note.title}</h3>
              <p>Author: {note.author_name}</p>
              <p>Created: {new Date(note.created_at).toLocaleDateString()}</p>
              <p>{note.content}</p>
              {note.author === currentUserId && editingNoteId === null && (
                <button
                  type="button"
                  className="edit-button"
                  onClick={() => startEditing(note)}
                >
                  Edit
                </button>
              )}
              {editingNoteId === note.id && (
                <form onSubmit={saveEdits}>
                  <label htmlFor={`note-title-${note.id}`}>Title:</label>
                  <br />
                  <input
                    type="text"
                    id={`note-title-${note.id}`}
                    required
                    maxLength={255}
                    value={updatedTitle}
                    onChange={(e) => setUpdatedTitle(e.target.value)}
                    disabled={isSaving}
                  />
                  <br />
                  <label htmlFor={`note-content-${note.id}`}>Content:</label>
                  <br />
                  <textarea
                    id={`note-content-${note.id}`}
                    required
                    value={updatedContent}
                    onChange={(e) => setUpdatedContent(e.target.value)}
                    disabled={isSaving}
                  />
                  <br />
                  {error && <p role="alert">{error}</p>}

                  <input
                    className="submit-button"
                    type="submit"
                    value={isSaving ? "Saving..." : "Save"}
                    disabled={isSaving}
                  />
                  <input
                    className="cancel-button"
                    type="button"
                    onClick={cancelEditing}
                    value="Cancel"
                    disabled={isSaving}
                  />
                </form>
              )}
            </div>
            ))}
            </div>
        </main>
      </div>
    </div>
  )
}

export default ForumModule;