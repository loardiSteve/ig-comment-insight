import { useRef, useState } from 'react';
import { AlertTriangle, FileCheck2, Upload } from 'lucide-react';
import type { CsvParsedData } from '../../types';

interface CsvUploaderProps {
  csvData: CsvParsedData | null;
  selectedColumn: string;
  csvError: string | null;
  disabled: boolean;
  onFileSelect: (file: File) => Promise<void>;
  onColumnChange: (column: string) => void;
  onReset: () => void;
}

export function CsvUploader({
  csvData,
  selectedColumn,
  csvError,
  disabled,
  onFileSelect,
  onColumnChange,
  onReset,
}: CsvUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && !disabled) {
      await onFileSelect(file);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await onFileSelect(file);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div>
      {!csvData ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            setIsDragging(false);
          }}
          onDrop={handleDrop}
          onClick={() => !disabled && fileInputRef.current?.click()}
          className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition cursor-pointer ${
            isDragging
              ? 'border-indigo-400 bg-indigo-50/50'
              : 'border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-slate-50'
          }`}
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-xs ring-1 ring-slate-200/80">
            <Upload className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm font-medium text-slate-800">
            Tarik &amp; lepas file <span className="text-indigo-600">.csv</span> di sini, atau klik
            untuk memilih file
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Mendukung ekspor dari IG Comment Exporter (otomatis mendeteksi kolom{' '}
            <code className="rounded bg-slate-200/60 px-1 py-0.5 text-[11px]">comment</code>,{' '}
            <code className="rounded bg-slate-200/60 px-1 py-0.5 text-[11px]">text</code>,{' '}
            <code className="rounded bg-slate-200/60 px-1 py-0.5 text-[11px]">content</code>)
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      ) : (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70">
                <FileCheck2 className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">{csvData.fileName}</p>
                <p className="text-xs text-slate-500">
                  {csvData.rows.length} baris data • {csvData.headers.length} kolom terbaca
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onReset}
              disabled={disabled}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
            >
              Ganti File CSV
            </button>
          </div>

          <div className="rounded-xl border border-slate-200/90 bg-white p-3.5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <label htmlFor="csv-column-select" className="text-xs font-medium text-slate-700">
                  Kolom Teks Komentar
                </label>
                {csvData.detectedColumn ? (
                  <p className="text-[11px] text-emerald-600">
                    Kolom komentar berhasil terdeteksi otomatis (dapat diubah jika perlu)
                  </p>
                ) : (
                  <p className="flex items-center gap-1 text-[11px] font-medium text-amber-700">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Nama kolom standar tidak ditemukan — silakan pilih kolom komentar
                  </p>
                )}
              </div>

              <select
                id="csv-column-select"
                value={selectedColumn}
                onChange={(e) => onColumnChange(e.target.value)}
                disabled={disabled}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none sm:min-w-52"
              >
                <option value="">-- Pilih Kolom Komentar --</option>
                {csvData.headers.map((header) => (
                  <option key={header} value={header}>
                    {header}
                  </option>
                ))}
              </select>
            </div>

            {selectedColumn && (
              <div className="mt-3 border-t border-slate-100 pt-2.5">
                <p className="text-[11px] font-medium tracking-wider text-slate-400 uppercase">
                  Contoh isi kolom &ldquo;{selectedColumn}&rdquo;:
                </p>
                <ul className="mt-1 space-y-1">
                  {csvData.rows.slice(0, 2).map((row, idx) => (
                    <li key={idx} className="truncate text-xs text-slate-600">
                      • {row[selectedColumn] || '(kosong)'}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {csvError && (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50/70 px-3.5 py-2.5 text-xs text-rose-700">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{csvError}</span>
        </div>
      )}
    </div>
  );
}
