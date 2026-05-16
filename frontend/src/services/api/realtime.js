import client from "./index";

const MOCK = import.meta.env.VITE_MOCK === "true";

const wait = (ms) => new Promise((res) => setTimeout(res, ms));

/**
 * Start real-time stress analysis session
 * @param {Object} config - Analysis configuration
 * @param {boolean} config.enable_video - Enable video analysis (facial expressions, eye tracking, etc.)
 * @param {boolean} config.enable_audio - Enable audio analysis (voice features, speech patterns, etc.)
 * @param {boolean} config.enable_behavioral - Enable behavioral analysis (typing speed, activity patterns, etc.)
 * @returns {Promise<Object>} Analysis session info
 */
export const startAnalysis = async (config) => {
  if (MOCK) {
    await wait(500);
    return {
      session_id: "mock_session_123",
      message: "Real-time analysis started successfully",
      timestamp: new Date().toISOString()
    };
  }

  const response = await client.post("/realtime/start", config);
  return response.data?.data || response.data;
};

/**
 * Stop real-time stress analysis session
 * @returns {Promise<Object>} Stop confirmation
 */
export const stopAnalysis = async () => {
  if (MOCK) {
    await wait(300);
    return {
      message: "Real-time analysis stopped successfully",
      timestamp: new Date().toISOString()
    };
  }

  const response = await client.post("/realtime/stop");
  return response.data?.data || response.data;
};

/**
 * Get current analysis status and latest results
 * @returns {Promise<Object>} Current status with latest stress analysis result
 */
export const getStatus = async () => {
  if (MOCK) {
    await wait(200);
    return {
      is_active: true,
      latest_result: {
        stress_level: "low",
        confidence_score: 0.85,
        recommendations: [
          "Continue your current routine",
          "Consider a short walk if feeling tense"
        ],
        timestamp: new Date().toISOString()
      }
    };
  }

  const response = await client.get("/realtime/status");
  return response.data?.data || response.data;
};

/**
 * Process a video frame for facial analysis
 * @param {Object} frameData - Video frame data
 * @param {string} frameData.frame_data - Base64 encoded JPEG frame
 * @returns {Promise<Object>} Facial analysis results
 */
export const processVideoFrame = async (frameData) => {
  if (MOCK) {
    await wait(100);
    return {
      facial_features: {
        eye_aspect_ratio: 0.28,
        mouth_aspect_ratio: 0.45,
        head_pose: { pitch: 2.1, yaw: -1.5, roll: 0.8 }
      },
      timestamp: new Date().toISOString()
    };
  }

  const response = await client.post("/realtime/video", frameData);
  return response.data?.data || response.data;
};

/**
 * Process an audio chunk for voice analysis
 * @param {Object} audioData - Audio chunk data
 * @param {Array<number>} audioData.audio_data - Float array of audio samples (0-1)
 * @param {number} audioData.sample_rate - Audio sample rate
 * @returns {Promise<Object>} Voice analysis results
 */
export const processAudioChunk = async (audioData) => {
  if (MOCK) {
    await wait(100);
    return {
      voice_features: {
        pitch: 185.3,
        volume: 0.67,
        speech_rate: 2.1
      },
      timestamp: new Date().toISOString()
    };
  }

  const response = await client.post("/realtime/audio", audioData);
  return response.data?.data || response.data;
};

/**
 * Record behavioral event for analysis
 * @param {Object} eventData - Behavioral event data
 * @param {string} eventData.event_type - Type of event ('typing', 'mouse', 'window_switch', etc.)
 * @param {number} eventData.count - Event count (for typing)
 * @param {number} eventData.movement - Movement distance (for mouse)
 * @returns {Promise<Object>} Event recording confirmation
 */
export const recordBehavioralEvent = async (eventData) => {
  if (MOCK) {
    await wait(50);
    return {
      recorded: true,
      timestamp: new Date().toISOString()
    };
  }

  const response = await client.post("/realtime/behavioral", eventData);
  return response.data?.data || response.data;
};

/**
 * Get stress analysis trends over time
 * @param {number} hours - Number of hours to look back (default: 1)
 * @returns {Promise<Object>} Trends data with statistics and peak periods
 */
export const getTrends = async (hours = 1) => {
  if (MOCK) {
    await wait(300);
    return {
      total_analyses: 45,
      average_stress: 1.8,
      confidence_trend: 0.82,
      peak_stress_periods: [
        ["14:30-14:45", 2.3],
        ["16:15-16:30", 2.1],
        ["18:00-18:15", 2.5]
      ],
      hourly_trends: [
        { hour: "13:00", avg_stress: 1.2, analyses: 8 },
        { hour: "14:00", avg_stress: 2.1, analyses: 12 },
        { hour: "15:00", avg_stress: 1.8, analyses: 15 },
        { hour: "16:00", avg_stress: 2.3, analyses: 10 }
      ]
    };
  }

  const response = await client.get(`/realtime/trends?hours=${hours}`);
  return response.data?.data || response.data;
};