"""
Real-time stress analysis system using multimodal data.
Combines facial expressions, voice signals, and behavioral patterns.
"""

import asyncio
import cv2
import numpy as np
import mediapipe as mp
import librosa
import time
from typing import Dict, List, Optional, Tuple
from dataclasses import dataclass
from collections import deque
import threading
import queue
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
import joblib
import os
from pathlib import Path
import json
from datetime import datetime, timedelta

@dataclass
class FacialFeatures:
    """Facial expression features."""
    eye_aspect_ratio: float = 0.0
    mouth_aspect_ratio: float = 0.0
    eyebrow_tension: float = 0.0
    lip_tightness: float = 0.0
    head_pose_angles: Tuple[float, float, float] = (0.0, 0.0, 0.0)
    blink_rate: float = 0.0

@dataclass
class VoiceFeatures:
    """Voice signal features."""
    pitch: float = 0.0
    pitch_variance: float = 0.0
    speech_rate: float = 0.0
    pause_frequency: float = 0.0
    tone_variation: float = 0.0
    mfccs: List[float] = None

@dataclass
class BehavioralFeatures:
    """Behavioral pattern features."""
    typing_speed: float = 0.0
    mouse_activity: float = 0.0
    window_switches: int = 0

@dataclass
class StressAnalysisResult:
    """Complete stress analysis result."""
    stress_level: str
    confidence_score: float
    features: Dict[str, float]
    timestamp: datetime
    recommendations: List[str]

class FacialAnalyzer:
    """Facial expression analysis using MediaPipe."""

    def __init__(self):
        self.mp_face_mesh = mp.solutions.face_mesh
        self.face_mesh = self.mp_face_mesh.FaceMesh(
            max_num_faces=1,
            refine_landmarks=True,
            min_detection_confidence=0.5,
            min_tracking_confidence=0.5
        )

        # Eye landmarks
        self.LEFT_EYE = [362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398]
        self.RIGHT_EYE = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246]

        # Mouth landmarks
        self.MOUTH = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 308, 324, 318, 402, 317, 14, 87, 178, 88, 95]

        # Eyebrow landmarks
        self.LEFT_EYEBROW = [276, 283, 282, 295, 285]
        self.RIGHT_EYEBROW = [46, 53, 52, 65, 55]

        self.blink_history = deque(maxlen=30)  # 30 frames for blink rate
        self.ear_history = deque(maxlen=10)

    def calculate_eye_aspect_ratio(self, eye_landmarks) -> float:
        """Calculate Eye Aspect Ratio (EAR)."""
        # Vertical distances
        v1 = np.linalg.norm(eye_landmarks[1] - eye_landmarks[5])
        v2 = np.linalg.norm(eye_landmarks[2] - eye_landmarks[4])

        # Horizontal distance
        h = np.linalg.norm(eye_landmarks[0] - eye_landmarks[3])

        return (v1 + v2) / (2.0 * h) if h > 0 else 0

    def calculate_mouth_aspect_ratio(self, mouth_landmarks) -> float:
        """Calculate Mouth Aspect Ratio (MAR)."""
        # Vertical distances
        v1 = np.linalg.norm(mouth_landmarks[13] - mouth_landmarks[19])
        v2 = np.linalg.norm(mouth_landmarks[14] - mouth_landmarks[18])
        v3 = np.linalg.norm(mouth_landmarks[15] - mouth_landmarks[17])

        # Horizontal distance
        h = np.linalg.norm(mouth_landmarks[0] - mouth_landmarks[6])

        return (v1 + v2 + v3) / (3.0 * h) if h > 0 else 0

    def calculate_eyebrow_tension(self, eyebrow_landmarks, eye_landmarks) -> float:
        """Calculate eyebrow tension relative to eyes."""
        eyebrow_center = np.mean(eyebrow_landmarks, axis=0)
        eye_center = np.mean(eye_landmarks, axis=0)
        return np.linalg.norm(eyebrow_center - eye_center)

    def calculate_lip_tightness(self, mouth_landmarks) -> float:
        """Calculate lip tightness based on mouth shape."""
        # Distance between upper and lower lip centers
        upper_lip_center = np.mean(mouth_landmarks[13:16], axis=0)
        lower_lip_center = np.mean(mouth_landmarks[17:20], axis=0)
        return np.linalg.norm(upper_lip_center - lower_lip_center)

    def calculate_head_pose(self, landmarks) -> Tuple[float, float, float]:
        """Calculate head pose angles (simplified)."""
        # This is a simplified version - full implementation would use 3D model
        nose_tip = landmarks[1]
        chin = landmarks[152]
        left_eye = landmarks[33]
        right_eye = landmarks[263]

        # Pitch (up/down)
        pitch = np.arctan2(chin[1] - nose_tip[1], chin[2] - nose_tip[2])

        # Yaw (left/right)
        yaw = np.arctan2(right_eye[0] - left_eye[0], right_eye[2] - left_eye[2])

        # Roll (tilt)
        roll = np.arctan2(left_eye[1] - right_eye[1], left_eye[0] - right_eye[0])

        return pitch, yaw, roll

    def detect_blink(self, ear: float) -> bool:
        """Detect blink based on EAR threshold."""
        return ear < 0.25  # Threshold for blink detection

    def analyze_frame(self, frame) -> FacialFeatures:
        """Analyze a single frame for facial features."""
        rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        results = self.face_mesh.process(rgb_frame)

        if not results.multi_face_landmarks:
            return FacialFeatures()

        landmarks = results.multi_face_landmarks[0].landmark
        landmark_points = np.array([(lm.x * frame.shape[1], lm.y * frame.shape[0], lm.z * frame.shape[1]) for lm in landmarks])

        # Extract eye landmarks
        left_eye = landmark_points[self.LEFT_EYE]
        right_eye = landmark_points[self.RIGHT_EYE]

        # Calculate EAR for both eyes
        left_ear = self.calculate_eye_aspect_ratio(left_eye)
        right_ear = self.calculate_eye_aspect_ratio(right_eye)
        ear = (left_ear + right_ear) / 2.0

        self.ear_history.append(ear)

        # Detect blink
        blink = self.detect_blink(ear)
        self.blink_history.append(blink)

        # Calculate blink rate (blinks per minute)
        blink_rate = sum(self.blink_history) / (len(self.blink_history) / 30) * 2  # Assuming 30 FPS

        # Mouth analysis
        mouth = landmark_points[self.MOUTH]
        mar = self.calculate_mouth_aspect_ratio(mouth)

        # Eyebrow tension
        left_eyebrow = landmark_points[self.LEFT_EYEBROW]
        right_eyebrow = landmark_points[self.RIGHT_EYEBROW]
        eyebrow_tension = (self.calculate_eyebrow_tension(left_eyebrow, left_eye) +
                          self.calculate_eyebrow_tension(right_eyebrow, right_eye)) / 2.0

        # Lip tightness
        lip_tightness = self.calculate_lip_tightness(mouth)

        # Head pose
        head_pose = self.calculate_head_pose(landmark_points)

        return FacialFeatures(
            eye_aspect_ratio=ear,
            mouth_aspect_ratio=mar,
            eyebrow_tension=eyebrow_tension,
            lip_tightness=lip_tightness,
            head_pose_angles=head_pose,
            blink_rate=blink_rate
        )

class VoiceAnalyzer:
    """Voice signal analysis using Librosa."""

    def __init__(self, sample_rate: int = 16000):
        self.sample_rate = sample_rate
        self.audio_buffer = deque(maxlen=sample_rate * 5)  # 5 seconds buffer
        self.pitch_history = deque(maxlen=100)
        self.pause_history = deque(maxlen=50)

    def add_audio_chunk(self, audio_chunk: np.ndarray):
        """Add audio chunk to buffer."""
        self.audio_buffer.extend(audio_chunk)

    def extract_pitch(self, audio: np.ndarray) -> float:
        """Extract average pitch from audio."""
        try:
            pitches, magnitudes = librosa.piptrack(y=audio, sr=self.sample_rate)
            pitch = np.mean(pitches[pitches > 0]) if np.any(pitches > 0) else 0
            return pitch
        except:
            return 0.0

    def extract_pitch_variance(self, audio: np.ndarray) -> float:
        """Extract pitch variance."""
        try:
            pitches, _ = librosa.piptrack(y=audio, sr=self.sample_rate)
            valid_pitches = pitches[pitches > 0]
            return np.var(valid_pitches) if len(valid_pitches) > 0 else 0
        except:
            return 0.0

    def extract_speech_rate(self, audio: np.ndarray) -> float:
        """Extract speech rate (words per minute approximation)."""
        try:
            # Simple energy-based speech detection
            rms = librosa.feature.rms(y=audio)[0]
            speech_frames = np.sum(rms > np.mean(rms) + np.std(rms))
            duration_seconds = len(audio) / self.sample_rate
            return (speech_frames / duration_seconds) * 60 if duration_seconds > 0 else 0
        except:
            return 0.0

    def detect_pauses(self, audio: np.ndarray) -> float:
        """Detect pause frequency."""
        try:
            rms = librosa.feature.rms(y=audio)[0]
            threshold = np.mean(rms) + 0.5 * np.std(rms)
            pauses = np.sum(rms < threshold)
            return pauses / len(rms) if len(rms) > 0 else 0
        except:
            return 0.0

    def extract_mfccs(self, audio: np.ndarray) -> List[float]:
        """Extract MFCC features."""
        try:
            mfccs = librosa.feature.mfcc(y=audio, sr=self.sample_rate, n_mfcc=13)
            return np.mean(mfccs, axis=1).tolist()
        except:
            return [0.0] * 13

    def extract_tone_variation(self, audio: np.ndarray) -> float:
        """Extract tone variation."""
        try:
            pitches, _ = librosa.piptrack(y=audio, sr=self.sample_rate)
            valid_pitches = pitches[pitches > 0]
            return np.std(valid_pitches) if len(valid_pitches) > 0 else 0
        except:
            return 0.0

    def analyze_audio(self) -> VoiceFeatures:
        """Analyze current audio buffer."""
        if len(self.audio_buffer) < self.sample_rate:  # Need at least 1 second
            return VoiceFeatures()

        audio = np.array(list(self.audio_buffer))

        pitch = self.extract_pitch(audio)
        pitch_variance = self.extract_pitch_variance(audio)
        speech_rate = self.extract_speech_rate(audio)
        pause_frequency = self.detect_pauses(audio)
        tone_variation = self.extract_tone_variation(audio)
        mfccs = self.extract_mfccs(audio)

        self.pitch_history.append(pitch)

        return VoiceFeatures(
            pitch=pitch,
            pitch_variance=pitch_variance,
            speech_rate=speech_rate,
            pause_frequency=pause_frequency,
            tone_variation=tone_variation,
            mfccs=mfccs
        )

class BehavioralAnalyzer:
    """Behavioral pattern analysis."""

    def __init__(self):
        self.typing_events = deque(maxlen=100)
        self.mouse_events = deque(maxlen=100)
        self.window_switches = 0
        self.last_activity_time = time.time()

    def record_typing(self, key_count: int = 1):
        """Record typing activity."""
        self.typing_events.append(time.time())

    def record_mouse_activity(self, movement: float = 1.0):
        """Record mouse activity."""
        self.mouse_events.append(time.time())

    def record_window_switch(self):
        """Record window switch."""
        self.window_switches += 1

    def calculate_typing_speed(self) -> float:
        """Calculate typing speed (keys per minute)."""
        if len(self.typing_events) < 2:
            return 0.0

        time_span = self.typing_events[-1] - self.typing_events[0]
        if time_span == 0:
            return 0.0

        return len(self.typing_events) / (time_span / 60)

    def calculate_mouse_activity(self) -> float:
        """Calculate mouse activity level."""
        if len(self.mouse_events) < 2:
            return 0.0

        time_span = self.mouse_events[-1] - self.mouse_events[0]
        if time_span == 0:
            return 0.0

        return len(self.mouse_events) / (time_span / 60)

    def get_features(self) -> BehavioralFeatures:
        """Get current behavioral features."""
        return BehavioralFeatures(
            typing_speed=self.calculate_typing_speed(),
            mouse_activity=self.calculate_mouse_activity(),
            window_switches=self.window_switches
        )

class StressClassifier:
    """Machine learning model for stress classification."""

    def __init__(self, user_id: str):
        self.user_id = user_id
        self.model_path = Path(f"models/{user_id}_stress_model.pkl")
        self.scaler_path = Path(f"models/{user_id}_scaler.pkl")
        self.baseline_path = Path(f"models/{user_id}_baseline.json")

        self.model = None
        self.scaler = None
        self.baseline_features = {}
        self.training_data = []

        self.load_model()

    def load_model(self):
        """Load or create ML model."""
        try:
            if self.model_path.exists():
                self.model = joblib.load(self.model_path)
                self.scaler = joblib.load(self.scaler_path)

            if self.baseline_path.exists():
                with open(self.baseline_path, 'r') as f:
                    self.baseline_features = json.load(f)
        except Exception as e:
            print(f"Error loading model: {e}")
            self.create_default_model()

    def create_default_model(self):
        """Create default model if none exists."""
        self.model = RandomForestClassifier(n_estimators=100, random_state=42)
        self.scaler = StandardScaler()

        # Default baseline (neutral state)
        self.baseline_features = {
            'ear': 0.3, 'mar': 0.5, 'eyebrow_tension': 50.0, 'lip_tightness': 20.0,
            'pitch': 150.0, 'pitch_variance': 10.0, 'speech_rate': 150.0,
            'pause_frequency': 0.3, 'tone_variation': 5.0, 'typing_speed': 200.0,
            'mouse_activity': 100.0, 'blink_rate': 15.0
        }

    def save_model(self):
        """Save model and baseline."""
        os.makedirs(self.model_path.parent, exist_ok=True)

        if self.model:
            joblib.dump(self.model, self.model_path)
        if self.scaler:
            joblib.dump(self.scaler, self.scaler_path)

        with open(self.baseline_path, 'w') as f:
            json.dump(self.baseline_features, f)

    def extract_features(self, facial: FacialFeatures, voice: VoiceFeatures,
                        behavioral: BehavioralFeatures) -> Dict[str, float]:
        """Extract feature vector from multimodal data."""
        features = {
            'ear': facial.eye_aspect_ratio,
            'mar': facial.mouth_aspect_ratio,
            'eyebrow_tension': facial.eyebrow_tension,
            'lip_tightness': facial.lip_tightness,
            'head_pitch': facial.head_pose_angles[0],
            'head_yaw': facial.head_pose_angles[1],
            'head_roll': facial.head_pose_angles[2],
            'blink_rate': facial.blink_rate,
            'pitch': voice.pitch,
            'pitch_variance': voice.pitch_variance,
            'speech_rate': voice.speech_rate,
            'pause_frequency': voice.pause_frequency,
            'tone_variation': voice.tone_variation,
            'typing_speed': behavioral.typing_speed,
            'mouse_activity': behavioral.mouse_activity,
            'window_switches': behavioral.window_switches
        }

        # Add MFCCs
        if voice.mfccs:
            for i, mfcc in enumerate(voice.mfccs):
                features[f'mfcc_{i}'] = mfcc

        return features

    def calculate_deviation_score(self, features: Dict[str, float]) -> float:
        """Calculate deviation from baseline."""
        deviations = []
        for key, value in features.items():
            if key in self.baseline_features and self.baseline_features[key] != 0:
                deviation = abs(value - self.baseline_features[key]) / abs(self.baseline_features[key])
                deviations.append(deviation)

        return np.mean(deviations) if deviations else 0.0

    def classify_stress(self, facial: FacialFeatures, voice: VoiceFeatures,
                       behavioral: BehavioralFeatures) -> StressAnalysisResult:
        """Classify stress level from multimodal features."""
        features = self.extract_features(facial, voice, behavioral)
        deviation_score = self.calculate_deviation_score(features)

        # Convert to feature vector for ML model
        feature_vector = np.array([features.get(key, 0) for key in sorted(features.keys())]).reshape(1, -1)

        if self.model and hasattr(self.model, 'predict_proba'):
            try:
                feature_vector_scaled = self.scaler.transform(feature_vector)
                probabilities = self.model.predict_proba(feature_vector_scaled)[0]
                predicted_class = np.argmax(probabilities)
                confidence = probabilities[predicted_class]

                # Map to stress levels
                stress_levels = ['low', 'medium', 'high']
                stress_level = stress_levels[min(predicted_class, len(stress_levels)-1)]

            except:
                # Fallback to deviation-based classification
                stress_level, confidence = self.deviation_based_classification(deviation_score)
        else:
            # Use deviation-based classification
            stress_level, confidence = self.deviation_based_classification(deviation_score)

        recommendations = self.get_recommendations(stress_level, features)

        return StressAnalysisResult(
            stress_level=stress_level,
            confidence_score=float(confidence),
            features=features,
            timestamp=datetime.now(),
            recommendations=recommendations
        )

    def deviation_based_classification(self, deviation: float) -> Tuple[str, float]:
        """Classify based on deviation from baseline."""
        if deviation < 0.2:
            return 'low', 0.8
        elif deviation < 0.5:
            return 'medium', 0.6
        else:
            return 'high', 0.9

    def get_recommendations(self, stress_level: str, features: Dict[str, float]) -> List[str]:
        """Get personalized recommendations."""
        recommendations = []

        if stress_level == 'high':
            recommendations.extend([
                "Take a 5-minute break and practice deep breathing",
                "Step away from your screen and stretch",
                "Consider listening to calming music",
                "Try progressive muscle relaxation"
            ])
        elif stress_level == 'medium':
            recommendations.extend([
                "Take a short walk or get some fresh air",
                "Practice mindfulness for a few minutes",
                "Hydrate and have a healthy snack"
            ])
        else:
            recommendations.extend([
                "Maintain your current healthy routine",
                "Continue regular exercise and good sleep habits"
            ])

        # Feature-specific recommendations
        if features.get('blink_rate', 0) > 25:
            recommendations.append("Your blink rate suggests eye strain - take regular breaks")

        if features.get('eyebrow_tension', 0) > 60:
            recommendations.append("Consider relaxation techniques for facial tension")

        if features.get('speech_rate', 0) > 200:
            recommendations.append("Try speaking more slowly to reduce stress")

        return recommendations[:5]  # Limit to 5 recommendations

    def update_baseline(self, features: Dict[str, float]):
        """Update user baseline with new normal features."""
        # Simple moving average update
        alpha = 0.1  # Learning rate
        for key, value in features.items():
            if key not in self.baseline_features:
                self.baseline_features[key] = value
            else:
                self.baseline_features[key] = (1 - alpha) * self.baseline_features[key] + alpha * value

        self.save_model()

class RealTimeStressAnalyzer:
    """Main real-time stress analysis system."""

    def __init__(self, user_id: str):
        self.user_id = user_id
        self.facial_analyzer = FacialAnalyzer()
        self.voice_analyzer = VoiceAnalyzer()
        self.behavioral_analyzer = BehavioralAnalyzer()
        self.classifier = StressClassifier(user_id)

        self.is_running = False
        self.analysis_results = deque(maxlen=1000)  # Store last 1000 results

        # Threading
        self.analysis_thread = None
        self.audio_queue = queue.Queue()
        self.frame_queue = queue.Queue()

    def start_analysis(self):
        """Start real-time analysis."""
        self.is_running = True
        self.analysis_thread = threading.Thread(target=self._analysis_loop)
        self.analysis_thread.daemon = True
        self.analysis_thread.start()

    def stop_analysis(self):
        """Stop real-time analysis."""
        self.is_running = False
        if self.analysis_thread:
            self.analysis_thread.join(timeout=1)

    def add_video_frame(self, frame):
        """Add video frame for analysis."""
        if self.is_running:
            try:
                self.frame_queue.put(frame, timeout=0.1)
            except queue.Full:
                pass

    def add_audio_chunk(self, audio_chunk: np.ndarray):
        """Add audio chunk for analysis."""
        if self.is_running:
            try:
                self.audio_queue.put(audio_chunk, timeout=0.1)
            except queue.Full:
                pass

    def record_behavioral_event(self, event_type: str, **kwargs):
        """Record behavioral events."""
        if event_type == 'typing':
            self.behavioral_analyzer.record_typing(kwargs.get('count', 1))
        elif event_type == 'mouse':
            self.behavioral_analyzer.record_mouse_activity(kwargs.get('movement', 1.0))
        elif event_type == 'window_switch':
            self.behavioral_analyzer.record_window_switch()

    def _analysis_loop(self):
        """Main analysis loop."""
        while self.is_running:
            try:
                # Process video frame
                facial_features = FacialFeatures()
                if not self.frame_queue.empty():
                    frame = self.frame_queue.get(timeout=0.01)
                    facial_features = self.facial_analyzer.analyze_frame(frame)

                # Process audio
                voice_features = VoiceFeatures()
                if not self.audio_queue.empty():
                    audio_chunk = self.audio_queue.get(timeout=0.01)
                    self.voice_analyzer.add_audio_chunk(audio_chunk)
                    voice_features = self.voice_analyzer.analyze_audio()

                # Get behavioral features
                behavioral_features = self.behavioral_analyzer.get_features()

                # Classify stress
                result = self.classifier.classify_stress(
                    facial_features, voice_features, behavioral_features
                )

                self.analysis_results.append(result)

                # Update baseline periodically (every 100 analyses)
                if len(self.analysis_results) % 100 == 0:
                    latest_features = result.features
                    self.classifier.update_baseline(latest_features)

                time.sleep(0.1)  # 10 FPS analysis

            except Exception as e:
                print(f"Analysis error: {e}")
                time.sleep(0.1)

    def get_latest_result(self) -> Optional[StressAnalysisResult]:
        """Get latest analysis result."""
        return self.analysis_results[-1] if self.analysis_results else None

    def get_recent_results(self, minutes: int = 5) -> List[StressAnalysisResult]:
        """Get results from last N minutes."""
        cutoff_time = datetime.now() - timedelta(minutes=minutes)
        return [r for r in self.analysis_results if r.timestamp > cutoff_time]

    def get_stress_trends(self, hours: int = 24) -> Dict[str, any]:
        """Get stress trends over time."""
        cutoff_time = datetime.now() - timedelta(hours=hours)
        recent_results = [r for r in self.analysis_results if r.timestamp > cutoff_time]

        if not recent_results:
            return {}

        # Calculate trends
        stress_levels = [r.stress_level for r in recent_results]
        confidence_scores = [r.confidence_score for r in recent_results]

        # Group by hour
        hourly_data = {}
        for result in recent_results:
            hour_key = result.timestamp.strftime('%Y-%m-%d %H:00')
            if hour_key not in hourly_data:
                hourly_data[hour_key] = []
            hourly_data[hour_key].append(result.stress_level)

        # Calculate average stress per hour
        hourly_avg = {}
        for hour, levels in hourly_data.items():
            # Convert to numeric for averaging
            numeric_levels = {'low': 1, 'medium': 2, 'high': 3}
            avg_level = np.mean([numeric_levels.get(level, 2) for level in levels])
            hourly_avg[hour] = avg_level

        return {
            'total_analyses': len(recent_results),
            'average_stress': np.mean([{'low': 1, 'medium': 2, 'high': 3}.get(level, 2) for level in stress_levels]),
            'peak_stress_periods': sorted(hourly_avg.items(), key=lambda x: x[1], reverse=True)[:5],
            'confidence_trend': np.mean(confidence_scores),
            'hourly_trends': hourly_avg
        }