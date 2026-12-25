import { useState } from 'react';

interface NotepadProps {
  windowId: string;
  onClose: () => void;
}

const key = 'nova.notepad.v1';
const warning = 'Temporary draft. Download before reloading.';
let temporary: string | undefined;

function readDraft() {
  if (temporary !== undefined) return { text: temporary, status: warning };
  try {
    return { text: localStorage.getItem(key) ?? '', status: 'Saves in this browser' };
  } catch {
    return { text: '', status: warning };
  }
}

const Notepad = (_props: NotepadProps) => {
  const [{ text, status }, setDraft] = useState(readDraft);

  function update(value: string) {
    try {
      if (value) localStorage.setItem(key, value);
      else localStorage.removeItem(key);
      temporary = undefined;
      setDraft({ text: value, status: value ? 'Saved in this browser' : 'Draft cleared' });
    } catch {
      temporary = value;
      setDraft({ text: value, status: warning });
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'note.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="h-full flex flex-col bg-white text-gray-900">
      <div className="bg-gray-100 border-b border-gray-300 flex text-sm">
        <button className="px-3 py-2 hover:bg-gray-200" onClick={download}>
          Download .txt
        </button>
        <button className="px-3 py-2 hover:bg-gray-200 disabled:opacity-50" disabled={!text}
          onClick={() => { if (confirm('Clear the saved draft?')) update(''); }}>
          Clear
        </button>
      </div>
      <textarea
        aria-label="Note"
        value={text}
        onChange={event => update(event.target.value)}
        className="flex-1 min-h-0 w-full resize-none p-4 font-mono text-sm select-text"
        placeholder="Start typing here..."
      />
      <div className="bg-gray-100 border-t px-3 py-1 text-xs flex flex-wrap justify-between gap-2">
        <span role="status">{status}</span>
        <span>Lines: {text.split('\n').length} / Characters: {Array.from(text).length}</span>
      </div>
    </div>
  );
};

export default Notepad;
