export enum VoiceName {
  Puck = 'Puck',
  Charon = 'Charon',
  Kore = 'Kore',
  Fenrir = 'Fenrir',
  Zephyr = 'Zephyr',
  Warrior = 'Warrior',
}

export interface GeneratedAudio {
  id: string;
  text: string;
  url: string;
  timestamp: number;
  voice: VoiceName;
}
