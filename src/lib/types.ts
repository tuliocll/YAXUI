export type GameStatus = 'queued' | 'converting' | 'completed' | 'error';

export interface Game {
  id: string;
  name: string;
  filePath: string;
  /** bytes; null until read, or when the file can't be read */
  size: number | null;
  status: GameStatus;
  /** last line extract-xiso printed (while converting) or the error message */
  detail: string;
  enabled: boolean;
  customDestination: string;
}
