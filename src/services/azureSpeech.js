import * as FileSystem from 'expo-file-system/legacy';
import { Audio } from 'expo-av';
import { AZURE_REGION, AZURE_SPEECH_KEY } from '../config/azureKeys';

export const speakText = async (text) => {
  try {
    if (!AZURE_REGION || !AZURE_SPEECH_KEY) {
      console.error("Missing Azure Region or Key");
      return false;
    }

    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      playsInSilentModeIOS: true,
      shouldDuckAndroid: true,
      playThroughEarpieceAndroid: false,
    });

    const speechEndPoint = `https://${AZURE_REGION}.tts.speech.microsoft.com/cognitiveservices/v1`;

    const ssml = `
      <speak version='1.0' xml:lang='en-US'>
        <voice xml:lang='en-US' xml:gender='Female' name='en-US-JennyNeural'>
          ${text}
        </voice>
      </speak>
    `;

    const response = await fetch(speechEndPoint, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': AZURE_SPEECH_KEY,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'audio-16khz-128kbitrate-mono-mp3',
        'User-Agent': 'FreshTrackAI'
      },
      body: ssml,
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error(`Azure Failed (${response.status}):`, errText);
      throw new Error(`Azure Speech Error: ${response.status}`);
    }

    const blob = await response.blob();
    const reader = new FileReader();

    return new Promise((resolve, reject) => {
      reader.onloadend = async () => {
        try {
          const base64data = reader.result.split(',')[1];
          const fileUri = `${FileSystem.documentDirectory}last_speech.mp3`;

          await FileSystem.writeAsStringAsync(fileUri, base64data, { 
            encoding: 'base64',
          });

          const { sound } = await Audio.Sound.createAsync(
            { uri: fileUri }, 
            { shouldPlay: true }
          );
          
          await sound.playAsync();
          resolve(true);

        } catch (err) {
          console.error("❌ Playback Error:", err);
          reject(err);
        }
      };
      
      reader.onerror = (e) => {
        console.error("❌ FileReader Error:", e);
        reject(e);
      };
      
      reader.readAsDataURL(blob);
    });

  } catch (error) {
    console.error("❌ Global Speech Error:", error);
    return false;
  }
};