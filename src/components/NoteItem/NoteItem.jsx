import React, { useState } from 'react';

// NoteItem component displays and manages individual notes
function NoteItem({ note, onDelete, onEdit, onToggleArchive }) {
  const [isEditing, setIsEditing] = useState(false); // State to control edit mode
  const [editedText, setEditedText] = useState(note.text); // State for edited note text
  const [editedTags, setEditedTags] = useState(note.tags.join(', ')); // State for edited tags (comma-separated)

  // Format date and time for display
  const formatDateTime = (date) => {
    if (!date) return '';
    const options = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return new Date(date).toLocaleDateString('ru-RU', options);
  };

  // Handle saving edited note
  const handleSave = () => {
    if (editedText.trim()) {
      const newTagsArray = editedTags.split(',').map(tag => tag.trim()).filter(tag => tag); // Parse tags
      onEdit(note.id, editedText, newTagsArray); // Call onEdit from parent, passing new text and tags
      setIsEditing(false); // Exit edit mode
    }
  };

  // Handle canceling edit mode
  const handleCancel = () => {
    setEditedText(note.text); // Revert text to original
    setEditedTags(note.tags.join(', ')); // Revert tags to original
    setIsEditing(false); // Exit edit mode
  };

  // Handle copying note text to clipboard
  const handleCopy = () => {
    navigator.clipboard.writeText(note.text);
    // Optional: Add a toast notification here if using a library like react-hot-toast
  };

  return (
    <li className="notes-list-item">
      {isEditing ? (
        // Edit mode UI
        <div className="note-item">
          <textarea /* Textarea for editing note content */
            value={editedText}
            onChange={(e) => setEditedText(e.target.value)}
            className="edit-input"
            rows="3" /* Multiple rows for better editing experience */
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) { /* Save on Enter (without Shift+Enter) */
                e.preventDefault();
                handleSave();
              } else if (e.key === 'Escape') { /* Cancel on Escape */
                handleCancel();
              }
            }}
            autoFocus /* Auto-focus when entering edit mode */
          />
          {/* Input for editing tags */}
          <input
            type="text"
            placeholder="Теги (через запятую)..."
            value={editedTags}
            onChange={(e) => setEditedTags(e.target.value)}
            className="edit-input"
          />
          <div className="note-actions">
            <button onClick={handleSave} className="save-button" disabled={!editedText.trim()}>Сохранить</button>
            <button onClick={handleCancel} className="cancel-button">Отмена</button>
          </div>
        </div>
      ) : (
        // View mode UI
        <div className="note-item">
          <div className="note-text-wrapper">
            <span className="note-text">{note.text}</span>
          </div>
          {/* Display tags if available */}
          {note.tags && note.tags.length > 0 && (
            <div className="note-tags">
              {note.tags.map((tag, index) => (
                <span key={index} className="note-tag">{tag}</span>
              ))}
            </div>
          )}
          {/* Display creation and last update timestamps */}
          <div className="note-meta">
            Создана: {formatDateTime(note.createdAt)} | Изменена: {formatDateTime(note.updatedAt)}
          </div>
          <div className="note-actions">
            <button onClick={handleCopy} className="action-button" title="Скопировать заметку">
              📋 {/* Copy icon */}
            </button>
            <button onClick={() => setIsEditing(true)} className="action-button" title="Редактировать">
              ✏️ {/* Edit icon */}
            </button>
            <button onClick={() => onToggleArchive(note.id)} className="action-button archive" title={note.isArchived ? "Разархивировать" : "Архивировать"}>
              {note.isArchived ? '↩️' : '📦'} {/* Archive/Unarchive icon */}
            </button>
            <button onClick={() => onDelete(note.id)} className="action-button" title="Удалить">
              🗑️ {/* Delete icon */}
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

export default NoteItem;
