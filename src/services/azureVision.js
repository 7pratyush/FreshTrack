import { AZURE_ENDPOINT, AZURE_KEY } from '../config/azureKeys';

/**
 * Sends a local image URI to Azure Computer Vision (Read API)
 * @param {string} imageUri - The local path to the photo on the phone
 * @returns {Promise<object>} - The text lines found in the image
 */

export const analyzeImage = async (imageUri) => {
  try {
    const blob = await new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.onload = function () {
        resolve(xhr.response);
      };
      xhr.onerror = function (e) {
        reject(new TypeError("Network request failed"));
      };
      xhr.responseType = 'blob';
      xhr.open('GET', imageUri, true);
      xhr.send(null);
    });

    const apiUrl = `${AZURE_ENDPOINT}vision/v3.2/read/analyze`;

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        'Ocp-Apim-Subscription-Key': AZURE_KEY,
      },
      body: blob,
    });

    if (!response.ok) {
      throw new Error(`Azure Error: ${response.status} ${response.statusText}`);
    }

    const operationLocation = response.headers.get('Operation-Location');

    if (!operationLocation) {
      throw new Error("No operation location returned from Azure");
    }

    return await pollForResults(operationLocation);

  } catch (error) {
    console.error("Analyze Image Error:", error);
    throw error;
  }
};

const pollForResults = async (operationUrl) => {
  let status = 'running';
  let retries = 0;
  let data = null;

  while ((status === 'running' || status === 'notStarted') && retries < 10) {
    await new Promise(resolve => setTimeout(resolve, 1000));

    const response = await fetch(operationUrl, {
      headers: { 'Ocp-Apim-Subscription-Key': AZURE_KEY },
    });
    
    data = await response.json();
    status = data.status;
    retries++;
  }

  if (status === 'succeeded') {
    return data.analyzeResult;
  } else {
    throw new Error('Timeout or Failed to read text');
  }
};