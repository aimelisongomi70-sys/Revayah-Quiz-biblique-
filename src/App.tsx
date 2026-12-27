import {useCallback, useEffect, useState} from 'react';
import {AuthScreen} from './components/AuthScreen';
import {HomeScreen} from './components/HomeScreen';
import {LevelsScreen} from './components/LevelsScreen';
import {NavigationShell} from './components/Navigation';
import {OfflineBanner} from './components/OfflineBanner';
import {ProfileScreen} from './components/ProfileScreen';
import {QuizScreen} from './components/QuizScreen';
import {ResultsScreen} from './components/ResultsScreen';
import {SettingsScreen} from './components/SettingsScreen';
import {SplashScreen} from './components/SplashScreen';
import {StatsScreen} from './components/StatsScreen';
import {selectRoundQuestions} from './data/questions';
import {GUEST_QUESTION_LIMIT, QUESTIONS_PER_ROUND} from './data/regions';
import {audioEngine} from './services/audio';
import {
  createDefaultSettings,
  loadActiveUser,
  loadGuestState,
  logoutUser,
  recordAuthenticatedRound,
  recordGuestRound,
  resetUserProgress,
  saveGuestState,
  saveUser,
} from './services/storage';
import type {
  ActiveQuizContext,
  DifficultySelection,
  GuestState,
  Question,
  RegionId,
  RoundResult,
  ScreenId,
  TrackId,
  UserAccount,
  UserSettings,
} from './types/revayah';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [user, setUser] = useState<UserAccount | null>(() => loadActiveUser());
  const [guest, setGuest] = useState<GuestState>(() => loadGuestState());
  const [authView, setAuthView] = useState<{
    open: boolean;
    mode: 'login' | 'register';
    limitBanner: boolean;
  }>({
    open: false,
    mode: 'login',
    limitBanner: false,
  });
  const [isGuestSession, setIsGuestSession] = useState(false);

  const [screen, setScreen] = useState<ScreenId>('home');
  const [activeTrack, setActiveTrack] = useState<TrackId>(
    () => loadActiveUser()?.activeTrack ?? loadGuestState().activeTrack ?? 'jeune'
  );
  const [selectedRegionId, setSelectedRegionId] = useState<RegionId>('ancien');
  const [activeQuiz, setActiveQuiz] = useState<ActiveQuizContext | null>(null);
  const [lastResult, setLastResult] = useState<RoundResult | null>(null);
  const [guestSettings, setGuestSettings] = useState<UserSettings>(() => {
    try {
      const raw = window.localStorage.getItem('revayah_guest_settings_v1');
      if (raw) return JSON.parse(raw) as UserSettings;
    } catch {
      // ignore
    }
    return createDefaultSettings();
  });

  const currentSettings: UserSettings = user?.settings ?? guestSettings;

  useEffect(() => {
    audioEngine.configure(currentSettings.soundEnabled, currentSettings.musicEnabled);
  }, [currentSettings.soundEnabled, currentSettings.musicEnabled]);

  useEffect(() => {
    const unlock = () => {
      audioEngine.unlock();
    };
    window.addEventListener('pointerdown', unlock, {once: true});
    window.addEventListener('keydown', unlock, {once: true});
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  const handleSplashFinish = useCallback(() => {
    setShowSplash(false);
  }, []);

  const handleAuthenticated = (account: UserAccount) => {
    setUser(account);
    setActiveTrack(account.activeTrack);
    setIsGuestSession(false);
    setAuthView({open: false, mode: 'login', limitBanner: false});
    setScreen('home');
  };

  const handlePlayGuest = (track: TrackId) => {
    const remaining = GUEST_QUESTION_LIMIT - guest.questionsAnswered;
    if (remaining <= 0) {
      setAuthView({open: true, mode: 'register', limitBanner: true});
      return;
    }
    setActiveTrack(track);
    const updatedGuest: GuestState = {...guest, activeTrack: track};
    setGuest(updatedGuest);
    saveGuestState(updatedGuest);
    setIsGuestSession(true);
    setAuthView({open: false, mode: 'login', limitBanner: false});
    setScreen('home');
  };

  const handleTrackChange = (track: TrackId) => {
    audioEngine.playClick();
    setActiveTrack(track);
    if (user) {
      const updated: UserAccount = {...user, activeTrack: track};
      setUser(updated);
      saveUser(updated);
    } else {
      const updatedGuest: GuestState = {...guest, activeTrack: track};
      setGuest(updatedGuest);
      saveGuestState(updatedGuest);
    }
  };

  const startGuestRound = (track: TrackId) => {
    const remaining = GUEST_QUESTION_LIMIT - guest.questionsAnswered;
    if (remaining <= 0) {
      setAuthView({open: true, mode: 'register', limitBanner: true});
      return;
    }
    const count = Math.min(QUESTIONS_PER_ROUND, remaining);
    const questions = selectRoundQuestions({
      track,
      regionId: 'mix',
      difficultySelection: 'progressif',
      seenIds: guest.seenQuestionIds,
      count,
    });
    setActiveQuiz({
      track,
      regionId: 'mix',
      level: 1,
      difficultySelection: 'progressif',
      isGuest: true,
      questions,
    });
    setScreen('quiz');
  };

  const startLevelRound = (
    regionId: RegionId,
    level: number,
    difficultySelection: DifficultySelection = 'progressif'
  ) => {
    if (!user) {
      startGuestRound(activeTrack);
      return;
    }
    const regionProgress = user.tracks[activeTrack].regions[regionId];
    // Strict sequential protection: never allow starting a locked level
    if (level > regionProgress.unlockedLevel) {
      return;
    }

    const questions = selectRoundQuestions({
      track: activeTrack,
      regionId,
      difficultySelection,
      seenIds: user.seenQuestionIds,
      count: QUESTIONS_PER_ROUND,
    });

    setSelectedRegionId(regionId);
    setActiveQuiz({
      track: activeTrack,
      regionId,
      level,
      difficultySelection,
      isGuest: false,
      questions,
    });
    setScreen('quiz');
  };

  const handleStartReview = () => {
    if (!user || !user.wrongQuestionIds?.length) return;
    audioEngine.playClick();
    const questions = selectRoundQuestions({
      track: activeTrack,
      regionId: 'review',
      difficultySelection: 'progressif',
      seenIds: user.seenQuestionIds,
      reviewIds: user.wrongQuestionIds,
      count: QUESTIONS_PER_ROUND,
    });
    setActiveQuiz({
      track: activeTrack,
      regionId: 'review',
      level: 1,
      difficultySelection: 'progressif',
      isGuest: false,
      questions,
    });
    setScreen('quiz');
  };

  const handleQuickPlay = () => {
    audioEngine.playClick();
    if (!user) {
      startGuestRound(activeTrack);
      return;
    }
    const rp = user.tracks[activeTrack].regions[selectedRegionId];
    startLevelRound(selectedRegionId, rp.unlockedLevel, 'progressif');
  };

  const handleCompleteRound = (
    answers: Array<{question: Question; selectedIndex: number; isCorrect: boolean}>
  ) => {
    if (!activeQuiz) return;

    if (activeQuiz.isGuest || !user) {
      const {updatedGuest, result} = recordGuestRound({
        guest,
        track: activeQuiz.track,
        answers,
      });
      setGuest(updatedGuest);
      setLastResult(result);
      setScreen('results');
      return;
    }

    const {updatedUser, result} = recordAuthenticatedRound({
      user,
      track: activeQuiz.track,
      regionId: activeQuiz.regionId as RegionId | 'review',
      level: activeQuiz.level,
      difficultySelection: activeQuiz.difficultySelection,
      answers,
    });
    setUser(updatedUser);
    setLastResult(result);
    setScreen('results');
  };

  const handleChangeAvatar = (avatarId: string) => {
    audioEngine.playClick();
    if (user) {
      const updated: UserAccount = {...user, avatarId};
      setUser(updated);
      saveUser(updated);
    } else {
      const updatedGuest: GuestState = {...guest, avatarId};
      setGuest(updatedGuest);
      saveGuestState(updatedGuest);
    }
  };

  const handleUpdateUsername = (username: string) => {
    if (!user) return;
    const updated: UserAccount = {...user, username};
    setUser(updated);
    saveUser(updated);
  };

  const handleUpdateSettings = (nextSettings: UserSettings) => {
    if (user) {
      const updated: UserAccount = {...user, settings: nextSettings};
      setUser(updated);
      saveUser(updated);
    } else {
      setGuestSettings(nextSettings);
      try {
        window.localStorage.setItem('revayah_guest_settings_v1', JSON.stringify(nextSettings));
      } catch {
        // ignore
      }
    }
    audioEngine.configure(nextSettings.soundEnabled, nextSettings.musicEnabled);
  };

  const handleResetProgress = () => {
    if (!user) return;
    const reset = resetUserProgress(user);
    setUser(reset);
    setSelectedRegionId('ancien');
    setScreen('home');
  };

  const handleLogout = () => {
    logoutUser();
    setUser(null);
    setIsGuestSession(false);
    setActiveQuiz(null);
    setLastResult(null);
    setScreen('home');
    setAuthView({open: true, mode: 'login', limitBanner: false});
  };

  const handleRequestAuth = () => {
    setAuthView({
      open: true,
      mode: 'register',
      limitBanner: !user && guest.questionsAnswered >= GUEST_QUESTION_LIMIT,
    });
  };

  const handleNavigate = (nextScreen: ScreenId) => {
    audioEngine.playClick();
    setScreen(nextScreen);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  if (showSplash) {
    return <SplashScreen onFinish={handleSplashFinish} />;
  }

  if (authView.open || (!user && !isGuestSession)) {
    return (
      <>
        <AuthScreen
          initialMode={authView.mode}
          guestQuestionsUsed={guest.questionsAnswered}
          guestLimitBanner={authView.limitBanner}
          onAuthenticated={handleAuthenticated}
          onPlayGuest={handlePlayGuest}
        />
        <OfflineBanner />
      </>
    );
  }

  const displayName = user ? user.username : 'Invité';
  const displayAvatar = user ? user.avatarId : guest.avatarId;
  const displayPoints = user
    ? user.tracks.jeune.points + user.tracks.adulte.points
    : guest.points;

  return (
    <>
      <NavigationShell
        currentScreen={screen}
        onNavigate={handleNavigate}
        username={displayName}
        avatarId={displayAvatar}
        points={displayPoints}
        isGuest={!user}
        hideChrome={screen === 'quiz'}
      >
        {screen === 'home' && (
          <HomeScreen
            user={user}
            guest={guest}
            activeTrack={activeTrack}
            onTrackChange={handleTrackChange}
            onQuickPlay={handleQuickPlay}
            onStartReview={handleStartReview}
            onOpenRegion={(regionId) => {
              audioEngine.playClick();
              setSelectedRegionId(regionId);
              setScreen('levels');
            }}
            onNavigate={handleNavigate}
            onRequestAuth={handleRequestAuth}
          />
        )}

        {screen === 'levels' && (
          <LevelsScreen
            user={user}
            activeTrack={activeTrack}
            selectedRegionId={selectedRegionId}
            onSelectRegion={setSelectedRegionId}
            onTrackChange={handleTrackChange}
            onStartLevel={startLevelRound}
            onRequestAuth={handleRequestAuth}
          />
        )}

        {screen === 'quiz' && activeQuiz && (
          <QuizScreen
            quiz={activeQuiz}
            guestAlreadyAnswered={guest.questionsAnswered}
            musicEnabled={currentSettings.musicEnabled}
            onToggleMusic={() =>
              handleUpdateSettings({
                ...currentSettings,
                musicEnabled: !currentSettings.musicEnabled,
              })
            }
            onCompleteRound={handleCompleteRound}
            onExit={() =>
              setScreen(activeQuiz.isGuest || activeQuiz.regionId === 'review' ? 'home' : 'levels')
            }
          />
        )}

        {screen === 'results' && lastResult && (
          <ResultsScreen
            result={lastResult}
            onNextLevel={(regionId, nextLevel) =>
              startLevelRound(regionId, nextLevel, 'progressif')
            }
            onReplay={() => {
              if (lastResult.isGuest) {
                startGuestRound(activeTrack);
              } else if (lastResult.regionId === 'review') {
                handleStartReview();
              } else {
                startLevelRound(
                  lastResult.regionId as RegionId,
                  lastResult.level,
                  lastResult.difficultySelection
                );
              }
            }}
            onBackToLevels={() =>
              setScreen(lastResult.isGuest || lastResult.regionId === 'review' ? 'home' : 'levels')
            }
            onRequestAuth={handleRequestAuth}
          />
        )}

        {(screen === 'profile' || screen === 'rewards') && (
          <ProfileScreen
            user={user}
            guest={guest}
            initialFocus={screen === 'rewards' ? 'rewards' : 'profile'}
            onChangeAvatar={handleChangeAvatar}
            onUpdateUsername={handleUpdateUsername}
            onRequestAuth={handleRequestAuth}
          />
        )}

        {screen === 'stats' && (
          <StatsScreen user={user} guest={guest} onRequestAuth={handleRequestAuth} />
        )}

        {screen === 'settings' && (
          <SettingsScreen
            user={user}
            settings={currentSettings}
            onUpdateSettings={handleUpdateSettings}
            onOpenAvatarEditor={() => setScreen('profile')}
            onResetProgress={handleResetProgress}
            onLogout={handleLogout}
            onRequestAuth={handleRequestAuth}
          />
        )}
      </NavigationShell>

      <OfflineBanner />
    </>
  );
}
