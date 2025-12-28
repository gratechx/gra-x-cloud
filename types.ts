
export enum Tab {
  Chat = 'Chat',
  FastChat = 'Fast Chat',
  Thinking = 'Thinking Mode',
  ImageGen = 'Image Generation',
  ImageAnalyze = 'Image Analysis',
  ImageEdit = 'Image Editing',
  VideoGen = 'Video Generation',
  VideoAnalyze = 'Video Analysis',
  Grounding = 'Grounding',
  TTS = 'Text-to-Speech',
  AudioTranscribe = 'Audio Transcription',
  Live = 'Live Conversation',
}

export interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}
