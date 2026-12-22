import { ArrowUpRight, X } from 'lucide-react';
import { links } from '../data/links';
import { Dialog } from './Dialog';

interface CvDialogProps {
  open: boolean;
  onClose: () => void;
}

// The ATS version comes first: it is the one most visitors want
const versions = [
  { href: links.cvAts, title: 'ATS version', detail: '1 page · concise and easy to scan' },
  { href: links.cvFull, title: 'Full version', detail: '3 pages · includes detailed projects' }
];

export const CvDialog = ({ open, onClose }: CvDialogProps) => (
  <Dialog open={open} onClose={onClose} label="Choose a CV version">
    <div className="p-5">
      <div className="flex items-center justify-between">
        <h2 className="eyebrow">Choose a CV version</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="-m-2 flex size-9 items-center justify-center rounded-md text-muted transition-colors hover:text-ink"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>

      <ul className="mt-4 space-y-2">
        {versions.map(({ href, title, detail }, i) => (
          <li key={href}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              data-autofocus={i === 0 ? true : undefined}
              className="flex items-center justify-between gap-4 rounded-md border border-line px-4 py-3 transition-colors hover:border-ink"
            >
              <span>
                <span className="block text-sm font-medium">{title}</span>
                <span className="block text-xs text-muted">{detail} · PDF</span>
              </span>
              <ArrowUpRight className="size-4 shrink-0 text-muted" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  </Dialog>
);
