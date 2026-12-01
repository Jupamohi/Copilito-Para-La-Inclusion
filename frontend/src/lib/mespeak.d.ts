declare module 'mespeak' {
  const motor: {
    loadConfig(config: object): void;
    loadVoice(voice: object): void;
    speak(text: string, options: { voice: string; rawdata: true }): ArrayBuffer | null;
  };
  export default motor;
}
