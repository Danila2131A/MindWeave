import React, { useState, forwardRef, useImperativeHandle, useRef } from 'react';

// NoteForm component, forwarded ref allows parent to access its internal input ref
const NoteForm = forwardRef(({ addNote }, ref) => {
  const [inputText, setInputText] = useState(''); // State for note text
  const [inputTags, setInputTags] = useState(''); // State for note tags (comma-separated)
  const inputRef = useRef(null); // Local ref for the textarea element

  // Expose focusInput method to parent component via useImperativeHandle
  useImperativeHandle(ref, () => ({
    focusInput: () => {
      inputRef.current?.focus();
    }
  }));

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputText.trim()) { // Check if input text is not empty or just whitespace
      addNote(inputText, inputTags); // Call addNote from parent, passing text and tags
      setInputText(''); // Clear text input after adding
      setInputTags(''); // Clear tags input after adding
      // inputRef.current?.focus(); // Focus can be set here or via useEffect in App.jsx
    }
  };

  return (
    <form onSubmit={handleSubmit} className="note-form">
      <textarea
        ref={inputRef} // Attach local ref to textarea
        placeholder="Добавьте новую заметку..."
        value={inputText}
        onChange={(e) => setInputText(e.target.value)}
        className="note-input"
        rows="1" // Initial number of rows for textarea
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) { // Add note on Enter (without Shift+Enter)
            e.preventDefault();
            handleSubmit(e);
          }
        }}
      />
      {/* Input field for tags */}
      <input
        type="text"
        placeholder="Теги (через запятую)..."
        value={inputTags}
        onChange={(e) => setInputTags(e.target.value)}
        className="note-input"
        style={{ flexBasis: '30%', minWidth: '150px' }} // Inline styles for tag input
      />
      <button type="submit" className="add-note-button" disabled={!inputText.trim()}>
        ➕ Добавить
      </button>
    </form>
  );
});

export default NoteForm;
