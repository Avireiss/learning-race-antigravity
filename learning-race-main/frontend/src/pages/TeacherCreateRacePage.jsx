import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { useNavigate } from 'react-router-dom';
import { COOKIE_TEACHER_TOKEN, COOKIE_RACE_ID, COOKIE_RACE_CODE } from '../config/cookieNames';
import { API_BASE } from '../config/Constants';
import { ROUTES } from '../config/routePaths';

const TeacherCreateRacePage = () => {
  const [title, setTitle] = useState('');
  const [targetScore, setTargetScore] = useState('350');
  const [isPrivateRace, setIsPrivateRace] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!Cookies.get(COOKIE_TEACHER_TOKEN)) {
      navigate(ROUTES.TEACHER_LOGIN);
    }
  }, [navigate]);

  const handleCreate = async (e) => {
    e.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      alert('Please enter a race name');
      return;
    }

    if (!targetScore || Number(targetScore) <= 0) {
      alert('Please enter a valid target score');
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new URLSearchParams();
      formData.append('token', Cookies.get(COOKIE_TEACHER_TOKEN));
      formData.append('raceTitle', trimmedTitle);

      const raceUiConfig = {
        targetScore: Number(targetScore),
        isPrivateRace,
      };
      sessionStorage.setItem('pendingRaceUiConfig', JSON.stringify(raceUiConfig));

      const res = await axios.post(`${API_BASE}/create-race`, formData);
      if (res.data.success) {
        Cookies.set(COOKIE_RACE_ID, res.data.raceId);
        Cookies.set(COOKIE_RACE_CODE, res.data.raceCode);
        navigate(ROUTES.TEACHER_LOBBY(res.data.raceCode));
      } else {
        alert(res.data.message || 'Failed to create race');
      }
    } catch (err) {
      alert('שגיאה ביצירת המרוץ');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="teacher-create-wrapper">
      <div className="teacher-create-grid" />

      <main className="teacher-create-shell">
        <section className="teacher-create-card">
          <div className="teacher-create-logo" aria-hidden="true">
            <div className="math-race-logo-symbols">
              <span>+</span>
              <span>1</span>
              <span>−</span>
              <span>3</span>
              <span>÷</span>
              <span>4</span>
            </div>
            <div className="math-race-logo-wordmark">
              <span className="logo-letter blue">M</span>
              <span className="logo-letter blue">A</span>
              <span className="logo-letter orange">T</span>
              <span className="logo-letter orange">H</span>
              <span className="logo-letter red">R</span>
              <span className="logo-letter red">A</span>
              <span className="logo-letter green">C</span>
              <span className="logo-letter yellow">E</span>
            </div>
            <div className="math-race-logo-symbols bottom">
              <span>+</span>
              <span>2</span>
              <span>×</span>
              <span>÷</span>
            </div>
          </div>

          <h1 className="teacher-create-title">Create Race</h1>
          <p className="teacher-create-subtitle">Fill in the details to create a race!</p>

          <form className="teacher-create-form" onSubmit={handleCreate}>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Name for race"
              className="teacher-create-input"
              autoComplete="off"
            />

            <input
              type="number"
              min="1"
              step="1"
              value={targetScore}
              onChange={(e) => setTargetScore(e.target.value)}
              placeholder="Target score"
              className="teacher-create-input"
            />

            <label className="teacher-create-checkbox-row">
              <input
                type="checkbox"
                checked={isPrivateRace}
                onChange={(e) => setIsPrivateRace(e.target.checked)}
              />
              <span className="teacher-create-checkbox-text">Private Race?</span>
              <span className="teacher-create-checkbox-note">(Only with code)</span>
            </label>

            <button type="submit" className="teacher-create-primary-btn" disabled={isSubmitting}>
              {isSubmitting ? 'Creating...' : 'Create Race'}
            </button>

            <button
              type="button"
              className="teacher-create-secondary-btn"
              onClick={() => navigate(ROUTES.HOME)}
              disabled={isSubmitting}
            >
              Back to Home
            </button>
          </form>
        </section>
      </main>
    </div>
  );
};

export default TeacherCreateRacePage;
