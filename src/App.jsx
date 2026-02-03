import React, { useState, useEffect, useRef } from "react";
import {
  Brain,
  Star,
  Trophy,
  Sparkles,
  Users,
  ArrowLeft,
  TrendingUp,
  Settings,
  Trash2,
} from "lucide-react";
import { AdMob, BannerAdSize, BannerAdPosition } from '@capacitor-community/admob';
import { NativePurchases } from '@capgo/native-purchases';

const DIFFICULTY_OPTIONS = [
  { value: 5, label: "2-5", description: "Beginner" },
  { value: 10, label: "2-10", description: "Intermediate" },
  { value: 12, label: "2-12", description: "Master" },
];

const PRACTICE_MODES = [
  { id: "times", label: "× only" },
  { id: "both", label: "× and ÷" },
];

const COLOR_THEMES = [
  {
    id: "purple",
    label: "Purple",
    bg: "from-purple-400 via-pink-400 to-blue-400",
    cardBg: "from-purple-100 to-pink-100",
    text: "text-purple-700",
    badge: "bg-purple-200 text-purple-700",
    button: "from-purple-500 to-pink-500",
    border: "border-purple-300",
    borderFocus: "focus:border-purple-500",
    ring: "focus:ring-purple-200",
    icon: "text-purple-600",
    settingsBtn: "text-purple-500 hover:text-purple-700 hover:bg-purple-200",
    statBg: "bg-purple-100",
  },
  {
    id: "ocean",
    label: "Ocean",
    bg: "from-blue-400 via-cyan-400 to-teal-400",
    cardBg: "from-blue-100 to-cyan-100",
    text: "text-blue-700",
    badge: "bg-blue-200 text-blue-700",
    button: "from-blue-500 to-cyan-500",
    border: "border-blue-300",
    borderFocus: "focus:border-blue-500",
    ring: "focus:ring-blue-200",
    icon: "text-blue-600",
    settingsBtn: "text-blue-500 hover:text-blue-700 hover:bg-blue-200",
    statBg: "bg-blue-100",
  },
  {
    id: "forest",
    label: "Forest",
    bg: "from-green-400 via-emerald-400 to-teal-400",
    cardBg: "from-green-100 to-emerald-100",
    text: "text-green-700",
    badge: "bg-green-200 text-green-700",
    button: "from-green-500 to-emerald-500",
    border: "border-green-300",
    borderFocus: "focus:border-green-500",
    ring: "focus:ring-green-200",
    icon: "text-green-600",
    settingsBtn: "text-green-500 hover:text-green-700 hover:bg-green-200",
    statBg: "bg-green-100",
  },
  {
    id: "sunset",
    label: "Sunset",
    bg: "from-orange-400 via-red-400 to-pink-400",
    cardBg: "from-orange-100 to-red-100",
    text: "text-orange-700",
    badge: "bg-orange-200 text-orange-700",
    button: "from-orange-500 to-red-500",
    border: "border-orange-300",
    borderFocus: "focus:border-orange-500",
    ring: "focus:ring-orange-200",
    icon: "text-orange-600",
    settingsBtn: "text-orange-500 hover:text-orange-700 hover:bg-orange-200",
    statBg: "bg-orange-100",
  },
  {
    id: "galaxy",
    label: "Galaxy",
    bg: "from-indigo-500 via-purple-500 to-pink-500",
    cardBg: "from-indigo-100 to-purple-100",
    text: "text-indigo-700",
    badge: "bg-indigo-200 text-indigo-700",
    button: "from-indigo-500 to-purple-500",
    border: "border-indigo-300",
    borderFocus: "focus:border-indigo-500",
    ring: "focus:ring-indigo-200",
    icon: "text-indigo-600",
    settingsBtn: "text-indigo-500 hover:text-indigo-700 hover:bg-indigo-200",
    statBg: "bg-indigo-100",
  },
];

const getTheme = (themeId) => {
  return COLOR_THEMES.find((t) => t.id === themeId) || COLOR_THEMES[0];
};

// Product IDs for in-app purchases
const PRODUCT_IDS = {
  ios: 'com.timestable.trainer.removeads',
  android: 'remove_ads',
};

const App = () => {
  const [screen, setScreen] = useState("select"); // 'select', 'practice', 'stats'
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [newUserName, setNewUserName] = useState("");
  const [newUserDifficulty, setNewUserDifficulty] = useState(12);
  const [editingUserId, setEditingUserId] = useState(null);
  const [problems, setProblems] = useState([]);
  const [currentProblem, setCurrentProblem] = useState(null);
  const [useDivision, setUseDivision] = useState(false);
  const [userAnswer, setUserAnswer] = useState("");
  const [sessionScore, setSessionScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [showCelebration, setShowCelebration] = useState(false);
  const answerInputRef = useRef(null);

  // In-app purchase state
  const [adsRemoved, setAdsRemoved] = useState(false);
  const [purchaseLoading, setPurchaseLoading] = useState(false);
  const [productInfo, setProductInfo] = useState(null);

  // Spaced repetition intervals (in number of problems)
  const INTERVALS = [1, 3, 7, 15, 30];

  // Load ad-free status from localStorage on mount
  useEffect(() => {
    try {
      const adFreeStatus = localStorage.getItem("timesTableAdFree");
      if (adFreeStatus === "true") {
        setAdsRemoved(true);
      }
    } catch (error) {
      console.error("Error loading ad-free status:", error);
    }
  }, []);

  // Initialize in-app purchases
  useEffect(() => {
    const initPurchases = async () => {
      try {
        // Get the appropriate product ID for the platform
        const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
        const productId = isIOS ? PRODUCT_IDS.ios : PRODUCT_IDS.android;

        // Get product info to display price
        const products = await NativePurchases.getProducts({
          productIdentifiers: [productId]
        });

        if (products.products && products.products.length > 0) {
          setProductInfo(products.products[0]);
        }
      } catch (error) {
        console.error('Error initializing purchases:', error);
      }
    };

    initPurchases();
  }, []);

  // Initialize AdMob on mount (only if ads not removed)
  useEffect(() => {
    if (adsRemoved) {
      // Ensure banner is removed if ads were purchased
      AdMob.removeBanner().catch(() => {});
      return;
    }

    const initAdMob = async () => {
      try {
        await AdMob.initialize({
          initializeForTesting: true, // Remove in production
          tagForChildDirectedTreatment: true, // COPPA compliance
          tagForUnderAgeOfConsent: true,
        });

        // Platform-specific test ad unit IDs
        const adId = /iPhone|iPad|iPod/i.test(navigator.userAgent)
          ? 'ca-app-pub-3940256099942544/2934735716' // iOS test banner
          : 'ca-app-pub-3940256099942544/6300978111'; // Android test banner

        await AdMob.showBanner({
          adId,
          adSize: BannerAdSize.BANNER,
          position: BannerAdPosition.BOTTOM_CENTER,
          isTesting: true, // Remove in production
        });
      } catch (error) {
        console.error('AdMob initialization error:', error);
      }
    };

    initAdMob();

    return () => {
      AdMob.removeBanner();
    };
  }, [adsRemoved]);

  // Handle purchasing remove ads
  const handlePurchaseRemoveAds = async () => {
    if (purchaseLoading) return;

    setPurchaseLoading(true);
    try {
      const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
      const productId = isIOS ? PRODUCT_IDS.ios : PRODUCT_IDS.android;

      const result = await NativePurchases.purchaseProduct({
        productIdentifier: productId
      });

      if (result.transactionId) {
        // Purchase successful
        localStorage.setItem("timesTableAdFree", "true");
        setAdsRemoved(true);
        await AdMob.removeBanner();
      }
    } catch (error) {
      // User cancelled or error occurred
      console.error('Purchase error:', error);
      if (error.code !== 'USER_CANCELLED') {
        alert('Purchase failed. Please try again.');
      }
    } finally {
      setPurchaseLoading(false);
    }
  };

  // Handle restoring purchases
  const handleRestorePurchases = async () => {
    if (purchaseLoading) return;

    setPurchaseLoading(true);
    try {
      const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
      const productId = isIOS ? PRODUCT_IDS.ios : PRODUCT_IDS.android;

      const result = await NativePurchases.restorePurchases();

      // Check if remove ads product was previously purchased
      const hasRemoveAds = result.transactions?.some(
        (t) => t.productIdentifier === productId
      );

      if (hasRemoveAds) {
        localStorage.setItem("timesTableAdFree", "true");
        setAdsRemoved(true);
        await AdMob.removeBanner();
        alert('Purchase restored successfully!');
      } else {
        alert('No previous purchases found.');
      }
    } catch (error) {
      console.error('Restore error:', error);
      alert('Failed to restore purchases. Please try again.');
    } finally {
      setPurchaseLoading(false);
    }
  };

  // Load users from localStorage on mount
  useEffect(() => {
    const loadUsers = () => {
      try {
        const savedUsers = localStorage.getItem("timesTableUsers");
        if (savedUsers) {
          setUsers(JSON.parse(savedUsers));
        }
      } catch (error) {
        console.error("Error loading users:", error);
        setUsers([]);
      }
    };
    loadUsers();
  }, []);

  // Save users to localStorage whenever users change
  useEffect(() => {
    if (users.length > 0) {
      try {
        localStorage.setItem("timesTableUsers", JSON.stringify(users));
      } catch (error) {
        console.error("Error saving users:", error);
      }
    }
  }, [users]);

  // Initialize problems for a user
  const initializeProblems = (userData) => {
    if (userData.problems && userData.problems.length > 0) {
      return userData.problems;
    }

    const maxNum = userData.maxNumber || 12;
    const initialProblems = [];
    for (let i = 2; i <= maxNum; i++) {
      for (let j = 2; j <= maxNum; j++) {
        initialProblems.push({
          num1: i,
          num2: j,
          answer: i * j,
          repetition: 0,
          nextReview: 0,
          correctCount: 0,
          totalAttempts: 0,
          lastSeen: -1,
        });
      }
    }
    return initialProblems.sort(() => Math.random() - 0.5);
  };

  // Create new user
  const createUser = () => {
    if (!newUserName.trim()) return;

    const newUser = {
      id: Date.now().toString(),
      name: newUserName.trim(),
      maxNumber: newUserDifficulty,
      theme: "purple",
      practiceMode: "both",
      totalScore: 0,
      bestStreak: 0,
      problems: [],
      createdAt: new Date().toISOString(),
    };

    setUsers([...users, newUser]);
    setNewUserName("");
    setNewUserDifficulty(12);
  };

  // Change user theme
  const changeUserTheme = (userId, newTheme) => {
    setUsers(
      users.map((user) => {
        if (user.id === userId) {
          return { ...user, theme: newTheme };
        }
        return user;
      }),
    );
  };

  // Change user practice mode
  const changeUserPracticeMode = (userId, newMode) => {
    setUsers(
      users.map((user) => {
        if (user.id === userId) {
          return { ...user, practiceMode: newMode };
        }
        return user;
      }),
    );
  };

  // Change user difficulty (resets problems)
  const changeUserDifficulty = (userId, newMaxNumber) => {
    setUsers(
      users.map((user) => {
        if (user.id === userId) {
          return {
            ...user,
            maxNumber: newMaxNumber,
            problems: [], // Reset problems to re-initialize with new difficulty
            totalScore: 0,
            bestStreak: 0,
          };
        }
        return user;
      }),
    );
    setEditingUserId(null);
  };

  // Delete user
  const deleteUser = (userId) => {
    if (window.confirm("Are you sure you want to delete this user? All progress will be lost.")) {
      setUsers(users.filter((user) => user.id !== userId));
      setEditingUserId(null);
    }
  };

  // Select user and start practice
  const selectUser = (user) => {
    setCurrentUser(user);
    const userProblems = initializeProblems(user);
    setProblems(userProblems);
    showNextProblem(getNextProblem(userProblems, user.totalScore), user);
    setSessionScore(0);
    setStreak(0);
    setScreen("practice");
  };

  // Save user progress
  const saveProgress = (updatedUser) => {
    setUsers(users.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
  };

  const getNextProblem = (problemList, currentIndex) => {
    // Find problems that are due for review
    const dueProblems = problemList.filter(
      (p, idx) => idx !== currentIndex && p.nextReview <= currentIndex,
    );

    if (dueProblems.length > 0) {
      // Prioritize problems with lower accuracy
      dueProblems.sort((a, b) => {
        const accuracyA =
          a.totalAttempts > 0 ? a.correctCount / a.totalAttempts : 0;
        const accuracyB =
          b.totalAttempts > 0 ? b.correctCount / b.totalAttempts : 0;
        return accuracyA - accuracyB;
      });
      return dueProblems[0];
    }

    // If no reviews due, get next new problem
    const unseenProblems = problemList.filter(
      (p, idx) => idx !== currentIndex && p.lastSeen === -1,
    );

    return unseenProblems.length > 0
      ? unseenProblems[0]
      : problemList[Math.floor(Math.random() * problemList.length)];
  };

  const showNextProblem = (problem, user = currentUser) => {
    setCurrentProblem(problem);
    const mode = user?.practiceMode || "both";
    setUseDivision(mode === "both" ? Math.random() < 0.5 : false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    console.log("Submit clicked - userAnswer:", userAnswer);

    const answer = parseInt(userAnswer);
    const expectedAnswer = useDivision ? currentProblem.num2 : currentProblem.answer;
    const correct = answer === expectedAnswer;

    console.log(
      "Answer:",
      answer,
      "Correct answer:",
      expectedAnswer,
      "Is correct:",
      correct,
    );

    if (correct) {
      const newSessionScore = sessionScore + 1;
      const newStreak = streak + 1;
      setSessionScore(newSessionScore);
      setStreak(newStreak);
      setFeedback("🎉 Correct!");

      if (newStreak % 5 === 0) {
        setShowCelebration(true);
        setTimeout(() => setShowCelebration(false), 2000);
      }

      // Update problem with spaced repetition
      const updatedProblems = problems.map((p) => {
        if (p.num1 === currentProblem.num1 && p.num2 === currentProblem.num2) {
          const newRepetition = Math.min(
            p.repetition + 1,
            INTERVALS.length - 1,
          );
          return {
            ...p,
            repetition: newRepetition,
            correctCount: p.correctCount + 1,
            totalAttempts: p.totalAttempts + 1,
            nextReview:
              currentUser.totalScore +
              newSessionScore +
              INTERVALS[newRepetition],
            lastSeen: currentUser.totalScore + newSessionScore,
          };
        }
        return p;
      });

      setProblems(updatedProblems);

      // Update and save user progress
      const updatedUser = {
        ...currentUser,
        totalScore: currentUser.totalScore + 1,
        bestStreak: Math.max(currentUser.bestStreak, newStreak),
        problems: updatedProblems,
      };
      setCurrentUser(updatedUser);
      saveProgress(updatedUser);

      setTimeout(() => {
        showNextProblem(
          getNextProblem(updatedProblems, problems.indexOf(currentProblem)),
        );
        setFeedback("");
      }, 1000);
    } else {
      setStreak(0);
      setFeedback(
        useDivision
          ? `Not quite! ${currentProblem.answer} ÷ ${currentProblem.num1} = ${currentProblem.num2}`
          : `Not quite! ${currentProblem.num1} × ${currentProblem.num2} = ${currentProblem.answer}`,
      );

      // Reset repetition for incorrect answers
      const updatedProblems = problems.map((p) => {
        if (p.num1 === currentProblem.num1 && p.num2 === currentProblem.num2) {
          return {
            ...p,
            repetition: 0,
            totalAttempts: p.totalAttempts + 1,
            nextReview: currentUser.totalScore + sessionScore + 1,
            lastSeen: currentUser.totalScore + sessionScore,
          };
        }
        return p;
      });

      setProblems(updatedProblems);

      // Save updated problems
      const updatedUser = {
        ...currentUser,
        problems: updatedProblems,
      };
      setCurrentUser(updatedUser);
      saveProgress(updatedUser);

      setTimeout(() => {
        showNextProblem(
          getNextProblem(updatedProblems, problems.indexOf(currentProblem)),
        );
        setFeedback("");
      }, 2000);
    }

    setUserAnswer("");
    answerInputRef.current?.focus();
  };

  const backToUserSelect = () => {
    setScreen("select");
    setCurrentUser(null);
    setProblems([]);
    setCurrentProblem(null);
    setSessionScore(0);
    setStreak(0);
  };

  // User Selection Screen
  if (screen === "select") {
    return (
      <div className={`min-h-screen bg-gradient-to-br from-purple-400 via-pink-400 to-blue-400 p-4 ${adsRemoved ? 'pb-4' : 'pb-20'}`}>
        <div className="max-w-4xl mx-auto py-8">
          {/* Remove Ads Banner */}
          {!adsRemoved && productInfo && (
            <div className="bg-gradient-to-r from-yellow-400 to-orange-400 rounded-2xl shadow-xl p-4 mb-6">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="text-white font-bold text-lg text-center sm:text-left">
                  Enjoy ad-free learning!
                </div>
                <div className="flex flex-col items-center gap-2">
                  <button
                    onClick={handlePurchaseRemoveAds}
                    disabled={purchaseLoading}
                    className="bg-white text-orange-600 font-bold px-6 py-2 rounded-xl hover:bg-orange-50 transition-all disabled:opacity-50"
                  >
                    {purchaseLoading ? 'Processing...' : `Remove Ads - ${productInfo.priceString || '$0.99'}`}
                  </button>
                  <button
                    onClick={handleRestorePurchases}
                    disabled={purchaseLoading}
                    className="text-white/90 text-sm underline hover:text-white"
                  >
                    Restore Purchase
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="bg-white rounded-3xl shadow-2xl p-8">
            <div className="flex items-center justify-center gap-3 mb-8">
              <Users className="w-12 h-12 text-purple-600" />
              <h1 className="text-4xl font-bold text-gray-800">
                Who's Learning Today?
              </h1>
            </div>

            {/* Existing users */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              {users.map((user) => {
                const maxNum = user.maxNumber || 12;
                const totalProblems = (maxNum - 1) * (maxNum - 1);
                const masteredProblems =
                  user.problems?.filter((p) => p.correctCount >= 3).length || 0;
                const difficultyLabel =
                  DIFFICULTY_OPTIONS.find((d) => d.value === maxNum)?.label ||
                  `1-${maxNum}`;
                const isEditing = editingUserId === user.id;
                const theme = getTheme(user.theme);

                return (
                  <div
                    key={user.id}
                    className={`bg-gradient-to-r ${theme.cardBg} p-6 rounded-2xl transition-all text-left`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className={`text-2xl font-bold ${theme.text}`}>
                        {user.name}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`${theme.badge} text-sm font-semibold px-3 py-1 rounded-full`}>
                          {difficultyLabel}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingUserId(isEditing ? null : user.id);
                          }}
                          className={`p-1 ${theme.settingsBtn} rounded-full transition-all`}
                        >
                          <Settings className="w-5 h-5" />
                        </button>
                      </div>
                    </div>

                    {isEditing ? (
                      <div className="space-y-3">
                        <div className="text-sm font-semibold text-gray-600">
                          Change Difficulty (resets progress):
                        </div>
                        <div className="flex gap-2">
                          {DIFFICULTY_OPTIONS.map((option) => (
                            <button
                              key={option.value}
                              onClick={() =>
                                changeUserDifficulty(user.id, option.value)
                              }
                              className={`flex-1 py-2 px-3 rounded-lg font-semibold text-sm transition-all ${
                                maxNum === option.value
                                  ? "bg-purple-500 text-white"
                                  : "bg-white text-purple-700 hover:bg-purple-200"
                              }`}
                            >
                              {option.label}
                            </button>
                          ))}
                        </div>
                        <div className="text-sm font-semibold text-gray-600">
                          Color Theme:
                        </div>
                        <div className="flex gap-2 flex-wrap">
                          {COLOR_THEMES.map((theme) => (
                            <button
                              key={theme.id}
                              onClick={() => changeUserTheme(user.id, theme.id)}
                              className={`py-2 px-3 rounded-lg font-semibold text-sm transition-all ${
                                (user.theme || "purple") === theme.id
                                  ? `bg-gradient-to-r ${theme.bg} text-white`
                                  : "bg-white text-gray-700 hover:bg-gray-100"
                              }`}
                            >
                              {theme.label}
                            </button>
                          ))}
                        </div>
                        <div className="text-sm font-semibold text-gray-600">
                          Practice Mode:
                        </div>
                        <div className="flex gap-2">
                          {PRACTICE_MODES.map((mode) => (
                            <button
                              key={mode.id}
                              onClick={() => changeUserPracticeMode(user.id, mode.id)}
                              className={`flex-1 py-2 px-3 rounded-lg font-semibold text-sm transition-all ${
                                (user.practiceMode || "both") === mode.id
                                  ? "bg-purple-500 text-white"
                                  : "bg-white text-purple-700 hover:bg-purple-200"
                              }`}
                            >
                              {mode.label}
                            </button>
                          ))}
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setEditingUserId(null)}
                            className="flex-1 py-2 text-gray-600 hover:text-gray-800 text-sm"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => deleteUser(user.id)}
                            className="flex items-center justify-center gap-1 px-4 py-2 text-red-600 hover:text-red-800 hover:bg-red-100 rounded-lg text-sm transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                            Delete
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="space-y-2 text-gray-700 mb-4">
                          <div className="flex items-center gap-2">
                            <Star className="w-5 h-5 text-yellow-600" />
                            <span className="font-semibold">
                              {user.totalScore} problems solved
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Trophy className="w-5 h-5 text-orange-600" />
                            <span className="font-semibold">
                              Best streak: {user.bestStreak}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <TrendingUp className="w-5 h-5 text-green-600" />
                            <span className="font-semibold">
                              {masteredProblems}/{totalProblems} mastered
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => selectUser(user)}
                          className={`w-full bg-gradient-to-r ${theme.button} text-white font-bold py-3 rounded-xl hover:shadow-xl transform hover:scale-105 transition-all`}
                        >
                          Start Practice
                        </button>
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Add new user */}
            <div className="border-t-2 border-gray-200 pt-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                Add New Learner
              </h2>
              <div className="space-y-4">
                <input
                  type="text"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && createUser()}
                  placeholder="Enter name..."
                  className="w-full text-xl border-2 border-purple-300 rounded-xl px-6 py-4 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
                />
                <div>
                  <label className="block text-lg font-semibold text-gray-700 mb-2">
                    Difficulty Level
                  </label>
                  <div className="flex gap-3">
                    {DIFFICULTY_OPTIONS.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setNewUserDifficulty(option.value)}
                        className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all ${
                          newUserDifficulty === option.value
                            ? "bg-purple-500 text-white shadow-lg"
                            : "bg-purple-100 text-purple-700 hover:bg-purple-200"
                        }`}
                      >
                        <div className="text-lg">{option.label}</div>
                        <div className="text-sm opacity-80">
                          {option.description}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  onClick={createUser}
                  disabled={!newUserName.trim()}
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xl font-bold px-8 py-4 rounded-xl hover:shadow-xl transform hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Add Learner
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Practice Screen
  if (!currentProblem)
    return (
      <div className="flex items-center justify-center h-screen">
        Loading...
      </div>
    );

  const practiceTheme = getTheme(currentUser.theme);

  return (
    <div className={`min-h-screen bg-gradient-to-br ${practiceTheme.bg} p-4 ${adsRemoved ? 'pb-4' : 'pb-20'}`}>
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-3xl shadow-2xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={backToUserSelect}
              className={`flex items-center gap-2 ${practiceTheme.icon} hover:opacity-80 font-semibold`}
            >
              <ArrowLeft className="w-6 h-6" />
              Switch User
            </button>
            <div className={`text-2xl font-bold ${practiceTheme.text}`}>
              {currentUser.name}
            </div>
          </div>

          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Brain className={`w-10 h-10 ${practiceTheme.icon}`} />
              <h1 className="text-3xl font-bold text-gray-800">
                Times Table Trainer
              </h1>
            </div>
            <div className="flex gap-4">
              <div className="flex items-center gap-2 bg-yellow-100 px-4 py-2 rounded-full">
                <Star className="w-5 h-5 text-yellow-600" />
                <span className="font-bold text-yellow-700">
                  {currentUser.totalScore}
                </span>
              </div>
              <div className="flex items-center gap-2 bg-orange-100 px-4 py-2 rounded-full">
                <Trophy className="w-5 h-5 text-orange-600" />
                <span className="font-bold text-orange-700">{streak}</span>
              </div>
            </div>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className={`bg-gradient-to-r ${practiceTheme.button} h-3 rounded-full transition-all duration-500`}
              style={{ width: `${Math.min((sessionScore / 20) * 100, 100)}%` }}
            />
          </div>
          <div className="text-center text-sm text-gray-600 mt-2">
            Session: {sessionScore} problems
          </div>
        </div>

        {/* Celebration overlay */}
        {showCelebration && (
          <div className="fixed inset-0 flex items-center justify-center pointer-events-none z-50">
            <div className="bg-yellow-400 text-white text-4xl font-bold px-12 py-8 rounded-3xl shadow-2xl animate-bounce">
              <div className="flex items-center gap-4">
                <Sparkles className="w-12 h-12" />
                <span>{streak} in a row! 🎊</span>
                <Sparkles className="w-12 h-12" />
              </div>
            </div>
          </div>
        )}

        {/* Problem card */}
        <div className="bg-white rounded-3xl shadow-2xl p-12 text-center">
          <div className="mb-8">
            <div className="text-5xl font-bold text-gray-800 mb-6">
              {useDivision
                ? `${currentProblem.answer} ÷ ${currentProblem.num1}`
                : `${currentProblem.num1} × ${currentProblem.num2}`} =
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <input
              ref={answerInputRef}
              type="number"
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              className={`w-full text-5xl text-center font-bold border-4 ${practiceTheme.border} rounded-2xl px-6 py-4 focus:outline-none ${practiceTheme.borderFocus} focus:ring-4 ${practiceTheme.ring} transition-all`}
              placeholder="?"
              autoFocus
            />

            <button
              type="submit"
              className={`w-full bg-gradient-to-r ${practiceTheme.button} text-white text-2xl font-bold py-6 rounded-2xl hover:shadow-xl transform hover:scale-105 transition-all active:scale-95`}
              disabled={!userAnswer}
            >
              Check Answer
            </button>
          </form>

          {/* Feedback */}
          {feedback && (
            <div
              className={`mt-6 text-2xl font-bold py-4 px-6 rounded-2xl ${
                feedback.includes("Correct")
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {feedback}
            </div>
          )}
        </div>

        {/* Info section */}
        <div className="mt-6 bg-white/80 rounded-2xl p-6 text-center">
          <p className="text-gray-700 text-lg">
            <span className="font-bold">🧠 Smart Learning:</span> Problems you
            get right will come back at just the right time to help you remember
            them forever!
          </p>
        </div>
      </div>
    </div>
  );
};

export default App;
