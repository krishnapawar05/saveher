let mediaRecorder = null
let audioChunks = []

export const recordAudio = async (durationSeconds = 5) => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ 
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true
      } 
    })

    mediaRecorder = new MediaRecorder(stream, {
      mimeType: 'audio/webm;codecs=opus'
    })

    audioChunks = []

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        audioChunks.push(event.data)
      }
    }

    return new Promise((resolve, reject) => {
      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' })
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop())
        resolve(audioBlob)
      }

      mediaRecorder.onerror = (error) => {
        stream.getTracks().forEach(track => track.stop())
        reject(error)
      }

      mediaRecorder.start()
      
      setTimeout(() => {
        if (mediaRecorder.state === 'recording') {
          mediaRecorder.stop()
        }
      }, durationSeconds * 1000)
    })
  } catch (error) {
    console.error('Audio recording error:', error)
    return null
  }
}

export const stopRecording = () => {
  if (mediaRecorder && mediaRecorder.state === 'recording') {
    mediaRecorder.stop()
  }
}

