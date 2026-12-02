'use client';
import { useEffect, useRef, useState } from 'react';
import { Eye, Download, Printer, X } from 'lucide-react';
export function JobCardPdfActions({ id, number }: { id: string; number: string }) {
  const [open, setOpen] = useState(false),
    [loaded, setLoaded] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null),
    dialog = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null);
  const url = '/api/job-cards/' + id + '/pdf';
  useEffect(() => {
    if (!open) return;
    dialog.current?.querySelector<HTMLButtonElement>('button')?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
      if (e.key === 'Tab') {
        const buttons = dialog.current?.querySelectorAll<HTMLElement>('button,a,iframe');
        if (!buttons?.length) return;
        const first = buttons[0],
          last = buttons[buttons.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [open]);
  function preview() {
    setLoaded(false);
    setOpen(true);
  }
  function close() {
    setOpen(false);
    trigger.current?.focus();
  }
  return (
    <div className="inline-actions">
      <button ref={trigger} className="button secondary" onClick={preview}>
        <Eye size={16} /> Preview PDF
      </button>
      <a className="button secondary" href={url + '?download=1'}>
        <Download size={16} /> Download PDF
      </a>
      <button className="button secondary" onClick={preview}>
        <Printer size={16} /> Print job card
      </button>
      {open && (
        <div className="pdf-overlay">
          <div
            className="pdf-dialog"
            ref={dialog}
            role="dialog"
            aria-modal="true"
            aria-label={'Job card PDF ' + number}
          >
            <div className="pdf-toolbar">
              <strong>{number} · A4 job card</strong>
              <button
                className="button secondary"
                disabled={!loaded}
                onClick={() => {
                  try {
                    frame.current?.contentWindow?.focus();
                    frame.current?.contentWindow?.print();
                  } catch {
                    window.open(url, '_blank', 'noopener');
                  }
                }}
              >
                <Printer size={15} /> Print
              </button>
              <a className="button secondary" href={url + '?download=1'}>
                <Download size={15} /> Download
              </a>
              <button className="icon-button" onClick={close} aria-label="Close preview">
                <X />
              </button>
            </div>
            <iframe
              ref={frame}
              title="Saved job card PDF preview"
              src={url}
              onLoad={() => setLoaded(true)}
            />
            <p className="muted" style={{ padding: '8px 20px', margin: 0, fontSize: 11 }}>
              Use the PDF viewer’s print control if your browser blocks direct printing. Choose A4
              portrait.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
