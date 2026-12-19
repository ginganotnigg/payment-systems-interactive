export interface TracePlayerProps {
  seq: number;
  maxSeq: number;
  playing: boolean;
  onSeq: (seq: number) => void;
  onPlaying: (playing: boolean) => void;
  labels: { play: string; pause: string; step: string };
}

export function TracePlayer({ seq, maxSeq, playing, onSeq, onPlaying, labels }: TracePlayerProps) {
  return (
    <div className="psi-player">
      <button type="button" className="psi-btn" onClick={() => onPlaying(!playing)}>
        {playing ? labels.pause : labels.play}
      </button>
      <button type="button" className="psi-btn" onClick={() => onSeq(Math.min(maxSeq, seq + 1))}>
        {labels.step}
      </button>
      <input
        type="range"
        min={0}
        max={Math.max(maxSeq, 0)}
        value={seq}
        onChange={(e) => onSeq(Number(e.target.value))}
        aria-label="timeline"
      />
      <span className="psi-player-seq">#{seq}</span>
    </div>
  );
}
