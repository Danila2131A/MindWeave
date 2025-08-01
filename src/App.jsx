import './App.css';
import React, { useEffect, useState, useRef, useMemo } from 'react';
import NoteForm from './components/NoteForm/NoteForm';
import NoteItem from './components/NoteItem/NoteItem';

// Component for the confirmation modal window
const ConfirmModal = ({ message, onConfirm, onCancel, isOpen }) => {
  if (!isOpen) return null;
  return (
    <div className={`modal-overlay ${isOpen ? 'open' : ''}`}>
      <div className="modal-content">
        <h3>{message}</h3>
        <div className="modal-actions">
          <button onClick={onConfirm} className="modal-button confirm-button">Подтвердить</button>
          <button onClick={onCancel} className="modal-button cancel-button">Отмена</button>
        </div>
      </div>
    </div>
  );
};

function App() {
  // State for notes, initialized from localStorage
  const [notes, setNotes] = useState(() => {
    try {
      const storedNotes = localStorage.getItem('notes');
      const parsedNotes = storedNotes ? JSON.parse(storedNotes) : [];
      // Ensure loaded notes have necessary fields for new features
      return parsedNotes.map(note => ({
        ...note,
        createdAt: note.createdAt ? new Date(note.createdAt) : new Date(), // Parse date or create new
        updatedAt: note.updatedAt ? new Date(note.updatedAt) : new Date(),
        isArchived: note.isArchived || false, // New field for archiving
        tags: note.tags || [] // New field for tags
      }));
    } catch (error) {
      console.error("Error loading notes from localStorage:", error);
      return [];
    }
  });

  const [searchTerm, setSearchTerm] = useState(''); // State for search term
  const [sortBy, setSortBy] = useState('updatedAtDesc'); // Default sort by updated date (newest first)
  const [showClearAllModal, setShowClearAllModal] = useState(false); // State for "Clear All" modal
  const [currentView, setCurrentView] = useState('active'); // 'active' or 'archived' notes view
  const [theme, setTheme] = useState('dark-theme'); // 'dark-theme' or 'light-theme'
  const [isSidebarOpen, setIsSidebarOpen] = useState(false); // State for sidebar visibility

  // Ref for the hidden file input for import
  const importFileInputRef = useRef(null);

  // Save notes to localStorage whenever notes state changes
  useEffect(() => {
    localStorage.setItem('notes', JSON.stringify(notes));
  }, [notes]);

  // Set theme class on body element
  useEffect(() => {
    document.body.className = theme;
  }, [theme]);

  // Ref for auto-focusing the note input field
  const noteFormRef = useRef(null);
  useEffect(() => {
    // Focus the input field on initial render or when the list is empty
    if (noteFormRef.current && notes.length === 0) {
      noteFormRef.current.focusInput();
    }
  }, [notes.length]); // Dependency on notes.length to re-focus when notes are cleared

  // Add a new note
  const addNote = (text, tagsInput) => { // Now accepts tags
    const now = new Date();
    const newTags = tagsInput.split(',').map(tag => tag.trim()).filter(tag => tag); // Parse tags from string
    setNotes(prevNotes => [...prevNotes, {
      id: Date.now(), // Simple ID based on timestamp
      text: text,
      createdAt: now,
      updatedAt: now,
      isArchived: false,
      tags: newTags
    }]);
  };

  // Delete a note
  const deleteNote = (id) => {
    if (window.confirm("Вы уверены, что хотите удалить эту заметку?")) { // Built-in confirmation
        setNotes(prevNotes => prevNotes.filter(note => note.id !== id));
    }
  };

  // Edit an existing note
  const editNote = (id, newText, newTags) => { // Accepts new tags
    setNotes(prevNotes => prevNotes.map(note =>
      note.id === id ? { ...note, text: newText, updatedAt: new Date(), tags: newTags } : note
    ));
  };

  // Toggle note archive status
  const toggleArchiveNote = (id) => {
    setNotes(prevNotes => prevNotes.map(note =>
      note.id === id ? { ...note, isArchived: !note.isArchived, updatedAt: new Date() } : note
    ));
  };

  // Handle "Clear All Notes" button click
  const handleClearAllNotes = () => {
    setShowClearAllModal(true);
  };

  // Confirm clearing all notes
  const confirmClearAllNotes = () => {
    setNotes([]);
    setShowClearAllModal(false);
  };

  // Cancel clearing all notes
  const cancelClearAllNotes = () => {
    setShowClearAllModal(false);
  };

  // Toggle between dark and light themes
  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'dark-theme' ? 'light-theme' : 'dark-theme');
  };

  // Toggle sidebar visibility
  const toggleSidebar = () => {
    setIsSidebarOpen(prev => !prev);
  };

  // Filter and sort notes based on search term, view, and sort criteria
  const filteredAndSortedNotes = useMemo(() => {
    let filtered = notes.filter(note => {
      // Search by note text or tags
      const matchesSearch = note.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            note.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
      
      // Filter by archive status
      const matchesArchiveStatus = (currentView === 'active' && !note.isArchived) ||
                                   (currentView === 'archived' && note.isArchived);
      return matchesSearch && matchesArchiveStatus;
    });

    // Apply sorting
    switch (sortBy) {
      case 'createdAtAsc':
        filtered.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
        break;
      case 'createdAtDesc':
        filtered.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        break;
      case 'updatedAtAsc':
        filtered.sort((a, b) => a.updatedAt.getTime() - b.updatedAt.getTime());
        break;
      case 'updatedAtDesc':
        filtered.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
        break;
      case 'alphaAsc':
        filtered.sort((a, b) => a.text.localeCompare(b.text));
        break;
      case 'alphaDesc':
        filtered.sort((a, b) => b.text.localeCompare(a.text));
        break;
      default:
        // Default sort by updated date descending
        filtered.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
        break;
    }
    return filtered;
  }, [notes, searchTerm, sortBy, currentView]);

  // Export notes to a JSON file
  const exportNotes = () => {
    // Convert Date objects to ISO strings for JSON serialization
    const dataStr = JSON.stringify(notes.map(note => ({
        ...note,
        createdAt: note.createdAt.toISOString(),
        updatedAt: note.updatedAt.toISOString()
    })), null, 2); // Pretty print JSON
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "my_notes.json"; // File name for download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url); // Clean up the object URL
  };

  // Import notes from a JSON file
  const importNotes = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedData = JSON.parse(e.target.result);
        if (Array.isArray(importedData)) {
            // Convert ISO strings back to Date objects
            const newNotes = importedData.map(note => ({
                ...note,
                createdAt: new Date(note.createdAt),
                updatedAt: new Date(note.updatedAt),
                isArchived: note.isArchived || false, // Ensure archive status is set
                tags: note.tags || [] // Ensure tags are set
            }));
            setNotes(newNotes);
            alert("Заметки успешно импортированы!"); // Using alert for simplicity
        } else {
            alert("Ошибка: Неверный формат файла. Ожидался массив заметок.");
        }
      } catch (error) {
        console.error("Error importing notes:", error);
        alert("Ошибка при импорте заметок. Убедитесь, что файл имеет корректный формат JSON.");
      }
    };
    reader.readAsText(file);
  };

  // Function to trigger the hidden file input click
  const handleImportButtonClick = () => {
    importFileInputRef.current?.click();
  };

  return (
    <div className="app-container">
      {/* Hamburger button for mobile sidebar */}
      <button className="hamburger-button" onClick={toggleSidebar}>
        ☰
      </button>

      {/* Sidebar */}
      <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">Меню</div>
        <button onClick={toggleTheme} className="sidebar-action-button theme">
          {theme === 'dark-theme' ? '☀️ Светлая тема' : '🌙 Темная тема'}
        </button>
        <button
            onClick={exportNotes}
            className="sidebar-action-button"
            disabled={notes.length === 0}
        >
            💾 Экспорт заметок
        </button>
        {/* Changed from label to button, and added ref for hidden input */}
        <button
            onClick={handleImportButtonClick}
            className="sidebar-action-button import"
        >
            ⬆️ Импорт заметок
        </button>
        <input
            ref={importFileInputRef} // Ref attached to hidden input
            type="file"
            accept=".json"
            onChange={importNotes}
            style={{ display: 'none' }} // Keep input hidden
        />
        <button
            onClick={handleClearAllNotes}
            className="sidebar-action-button delete"
            disabled={notes.length === 0}
        >
            Очистить все 🧹
        </button>
      </aside>

      {/* Overlay when sidebar is open (for mobile) */}
      <div className={`overlay ${isSidebarOpen ? 'open' : ''}`} onClick={toggleSidebar}></div>

      {/* Main content area */}
      <div className={`app-main-content ${isSidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="container">
          <h1 className="main-title">Мои заметки</h1>
          <NoteForm addNote={addNote} ref={noteFormRef} />

          {/* Controls for search and sort */}
          <div className="notes-controls">
              <input
                  type="search"
                  placeholder="Поиск заметок по тексту или тегам..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
              />
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                  <option value="updatedAtDesc">По новизне (изменены)</option>
                  <option value="updatedAtAsc">По старинке (изменены)</option>
                  <option value="createdAtDesc">По новизне (созданы)</option>
                  <option value="createdAtAsc">По старинке (созданы)</option>
                  <option value="alphaAsc">По алфавиту (А-Я)</option>
                  <option value="alphaDesc">По алфавиту (Я-А)</option>
              </select>
          </div>

          {/* Filter tabs for active/archived notes */}
          <div className="filter-tabs">
              <button
                  className={`filter-tab-button ${currentView === 'active' ? 'active' : ''}`}
                  onClick={() => setCurrentView('active')}
              >
                  Активные
              </button>
              <button
                  className={`filter-tab-button ${currentView === 'archived' ? 'active' : ''}`}
                  onClick={() => setCurrentView('archived')}
              >
                  Архив
              </button>
          </div>

          {/* Notes list */}
          <ul className="notes-list">
            {filteredAndSortedNotes.length === 0 ? (
              <div className="empty-notes">
                {searchTerm ? "Ничего не найдено по вашему запросу." :
                 (currentView === 'active' ? "Нет активных заметок. Добавьте первую!" : "Архив пуст.")}
              </div>
            ) : (
              filteredAndSortedNotes.map((note) => (
                <NoteItem
                  key={note.id}
                  note={note}
                  onDelete={deleteNote}
                  onEdit={editNote}
                  onToggleArchive={toggleArchiveNote}
                />
              ))
            )}
          </ul>
        </div>
      </div>

      {/* Confirmation modal for clearing all notes */}
      <ConfirmModal
        isOpen={showClearAllModal}
        message="Вы уверены, что хотите удалить ВСЕ заметки? Это действие необратимо."
        onConfirm={confirmClearAllNotes}
        onCancel={cancelClearAllNotes}
      />
    </div>
  );
}

export default App;
