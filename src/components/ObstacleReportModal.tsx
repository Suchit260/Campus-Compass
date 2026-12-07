import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { presets, reportablePaths } from '../data/rvceGraphData';
import { Dialog } from './Dialog';

export function ObstacleReportModal({
  close,
  report,
}: {
  close: () => void;
  report: (title: string, edgeIds: string[]) => void;
}) {
  const [custom, setCustom] = useState(false);
  const [title, setTitle] = useState('');
  const [edge, setEdge] = useState('');
  return (
    <Dialog
      title="Report an obstacle"
      subtitle="Reports update routes on this device."
      onClose={close}
    >
      <div className="report-presets">
        {presets.map((preset) => (
          <button
            key={preset.title}
            onClick={() => report(preset.title, preset.edgeIds)}
          >
            {preset.title}
            <ArrowUpRight size={17} />
          </button>
        ))}
      </div>
      <button
        className="button button-secondary"
        onClick={() => setCustom(!custom)}
        aria-expanded={custom}
      >
        Custom barrier
      </button>
      {custom && (
        <form
          className="barrier-form"
          onSubmit={(event) => {
            event.preventDefault();
            if (edge && title.trim()) report(title.trim(), reportablePaths[Number(edge)].edgeIds);
          }}
        >
          <label>
            What is blocked?
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
              maxLength={100}
            />
          </label>
          <div>
            <label htmlFor="barrier-path">Path</label>
            <select
              id="barrier-path"
              value={edge}
              onChange={(event) => setEdge(event.target.value)}
              required
            >
              <option value="">Choose a path</option>
              {reportablePaths.map((path, index) => (
                <option key={path.edgeIds[0]} value={index}>
                  {path.label}
                </option>
              ))}
            </select>
          </div>
          <button
            className="button button-primary"
            disabled={!edge || !title.trim()}
          >
            Save report
          </button>
        </form>
      )}
    </Dialog>
  );
}
