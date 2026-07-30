import { useRef, useState } from 'react';

interface Props {
  onFile: (file: File) => void;
}

export default function DropZone({ onFile }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        if (e.dataTransfer.files[0]) onFile(e.dataTransfer.files[0]);
      }}
      className={`border-[1.5px] border-dashed rounded-sm px-4 py-6 text-center cursor-pointer transition-colors ${
        dragging ? 'border-teal bg-teal/5' : 'border-line hover:border-teal'
      }`}
    >
      <div className="font-mono text-teal text-xl mb-1.5">[+]</div>
      <div className="text-sm text-text">Drop a CSV, or click to browse</div>
      <div className="text-xs text-textFaint mt-1">parsed locally in your browser</div>
      <input
        ref={inputRef}
        type="file"
        accept=".csv"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
      />
    </div>
  );
}
