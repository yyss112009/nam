import type { LanguageCode } from './types';

export interface Translations {
  appName: string;
  nav: {
    counter: string;
    history: string;
    goals: string;
    mantras: string;
    settings: string;
  };
  auth: {
    signIn: string;
    signOut: string;
    guestMode: string;
    cloudSynced: string;
    syncing: string;
    syncError: string;
    syncNow: string;
    mergePromptTitle: string;
    mergePromptBody: string;
    mergeKeepCloud: string;
    mergeCombine: string;
    privacyNote: string;
    accountHeading: string;
    accountDesc: string;
  };
  home: {
    welcomeNamed: string;
    welcomeGuest: string;
    subtitle: string;
    quickHistory: string;
    quickGoal: string;
    quickMantras: string;
    tapHint: string;
    keyboardHint: string;
    sessionCount: string;
    todayTotal: string;
    allTimeTotal: string;
    completedMalas: string;
    malaProgress: string;
    dailyGoal: string;
    currentStreak: string;
    days: string;
    day: string;
    undo: string;
    resetSession: string;
    resetConfirmTitle: string;
    resetConfirmBody: string;
    cancel: string;
    confirmReset: string;
    malaCompleteTitle: string;
    malaCompleteBody: string;
    saveSession: string;
    sessionSaved: string;
    nothingToSave: string;
    beadLabel: string;
  };
  mantras: {
    title: string;
    subtitle: string;
    addTitle: string;
    nameLabel: string;
    namePlaceholder: string;
    nativeLabel: string;
    nativePlaceholder: string;
    descLabel: string;
    descPlaceholder: string;
    addBtn: string;
    saveBtn: string;
    edit: string;
    select: string;
    selected: string;
    archive: string;
    restore: string;
    delete: string;
    showArchived: string;
    hideArchived: string;
    totalRepeats: string;
    malasLabel: string;
    emptyActive: string;
    deleteConfirmTitle: string;
    deleteConfirmBody: string;
  };
  goals: {
    title: string;
    subtitle: string;
    streakCardTitle: string;
    bestStreak: string;
    activeDaysTotal: string;
    streakRuleTitle: string;
    streakRuleBody: string;
    streakEncouragementZero: string;
    streakEncouragementActive: string;
    createTitle: string;
    goalTitleLabel: string;
    goalTitlePlaceholder: string;
    mantraScopeLabel: string;
    allMantras: string;
    periodLabel: string;
    periodDaily: string;
    periodWeekly: string;
    periodMonthly: string;
    periodCustom: string;
    targetLabel: string;
    endDateLabel: string;
    addGoalBtn: string;
    activeGoals: string;
    achieved: string;
    inProgress: string;
    deleteGoal: string;
    emptyGoals: string;
  };
  history: {
    title: string;
    subtitle: string;
    today: string;
    thisWeek: string;
    thisMonth: string;
    allTime: string;
    range7: string;
    range30: string;
    range90: string;
    rangeAll: string;
    filterMantra: string;
    allMantras: string;
    trendChartTitle: string;
    malaChartTitle: string;
    perMantraTitle: string;
    dateLogTitle: string;
    dateCol: string;
    mantraCol: string;
    countCol: string;
    malasCol: string;
    emptyTitle: string;
    emptyBody: string;
    startJapCta: string;
    exportJson: string;
    exportCsv: string;
    totalMalasWord: string;
  };
  settings: {
    title: string;
    subtitle: string;
    profileTitle: string;
    displayNameLabel: string;
    displayNamePlaceholder: string;
    appearanceTitle: string;
    themeLabel: string;
    themeLight: string;
    themeDark: string;
    themeDevotional: string;
    bgBlurLabel: string;
    languageLabel: string;
    practiceTitle: string;
    malaSizeLabel: string;
    customMalaPlaceholder: string;
    dailyGoalLabel: string;
    feedbackTitle: string;
    soundLabel: string;
    soundDesc: string;
    testSound: string;
    vibrationLabel: string;
    vibrationDesc: string;
    vibrationUnsupported: string;
    dataTitle: string;
    exportTitle: string;
    dangerTitle: string;
    deleteAllBtn: string;
    deleteAllTitle: string;
    deleteAllBody: string;
    confirmDeleteAll: string;
    savedNote: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, Translations> = {
  en: {
    appName: 'Naam Jap',
    nav: {
      counter: 'Counter',
      history: 'History',
      goals: 'Goals',
      mantras: 'Mantras',
      settings: 'Settings',
    },
    auth: {
      signIn: 'Sign in',
      signOut: 'Sign out',
      guestMode: 'Guest mode · Saved on this device',
      cloudSynced: 'Cloud backup active',
      syncing: 'Syncing...',
      syncError: 'Sync paused',
      syncNow: 'Back up now',
      mergePromptTitle: 'Combine local practice with your account?',
      mergePromptBody:
        'We found chanting progress saved on this device. Would you like to merge it into your cloud backup or load your existing cloud records?',
      mergeKeepCloud: 'Load cloud data',
      mergeCombine: 'Merge both',
      privacyNote:
        'We store only your chanting records and preferences. No email address, phone number, or personal profile details are copied to your database records.',
      accountHeading: 'Account & Cloud Backup',
      accountDesc:
        'Practice freely in guest mode, or sign in with Google to keep your mantras, goals, and history synced across devices.',
    },
    home: {
      welcomeNamed: 'Peaceful practice, {name}',
      welcomeGuest: 'Peaceful practice',
      subtitle: 'Tap calmly to count each repetition and complete your mala.',
      quickHistory: 'View History',
      quickGoal: 'Set Goal',
      quickMantras: 'Manage Mantras',
      tapHint: 'Tap to count',
      keyboardHint: 'Press Space or Enter',
      sessionCount: 'Current Session',
      todayTotal: "Today's Total",
      allTimeTotal: 'All-Time Total',
      completedMalas: 'Completed Malas',
      malaProgress: 'Mala Progress',
      dailyGoal: 'Daily Goal',
      currentStreak: 'Practice Streak',
      days: 'days',
      day: 'day',
      undo: 'Undo',
      resetSession: 'Reset Session',
      resetConfirmTitle: 'Reset current session?',
      resetConfirmBody:
        'This sets only the current session display back to 0. Your daily, mantra, and all-time history remain safely preserved.',
      cancel: 'Cancel',
      confirmReset: 'Reset',
      malaCompleteTitle: 'Mala completed',
      malaCompleteBody: 'You completed {size} repetitions of {mantra}.',
      saveSession: 'Save Session',
      sessionSaved: 'Session recorded in history.',
      nothingToSave: 'Tap at least once to record a session.',
      beadLabel: 'Bead {current} of {size}',
    },
    mantras: {
      title: 'Naam & Mantras',
      subtitle: 'Select, organize, or create the sacred names you practice daily.',
      addTitle: 'Add a new mantra',
      nameLabel: 'Mantra name',
      namePlaceholder: 'e.g. Om Namah Shivaya',
      nativeLabel: 'Native script (optional)',
      nativePlaceholder: 'e.g. ॐ नमः शिवाय',
      descLabel: 'Short note (optional)',
      descPlaceholder: 'Morning chant or reflection',
      addBtn: 'Add Mantra',
      saveBtn: 'Save Changes',
      edit: 'Edit',
      select: 'Select',
      selected: 'Active',
      archive: 'Archive',
      restore: 'Restore',
      delete: 'Delete',
      showArchived: 'Show archived',
      hideArchived: 'Hide archived',
      totalRepeats: 'repetitions',
      malasLabel: 'malas',
      emptyActive: 'No active mantras yet. Add one above to begin counting.',
      deleteConfirmTitle: 'Delete this mantra?',
      deleteConfirmBody:
        'This removes the mantra from your active list. Existing daily date totals remain in your history summary.',
    },
    goals: {
      title: 'Goals & Streaks',
      subtitle: 'Gentle targets to support a steady, unhurried daily practice.',
      streakCardTitle: 'Consecutive Practice Days',
      bestStreak: 'Longest streak',
      activeDaysTotal: 'Total active days',
      streakRuleTitle: 'How streaks are calculated',
      streakRuleBody:
        'A day counts whenever at least 1 repetition is recorded using your device local date. Days without practice simply pause the run—never a failure.',
      streakEncouragementZero: 'Begin peacefully whenever you are ready. Even one chant starts today.',
      streakEncouragementActive: 'Steady devotion builds quiet strength, one repetition at a time.',
      createTitle: 'Create a goal',
      goalTitleLabel: 'Goal title',
      goalTitlePlaceholder: 'e.g. Morning 2 Malas',
      mantraScopeLabel: 'Mantra scope',
      allMantras: 'All mantras combined',
      periodLabel: 'Period',
      periodDaily: 'Daily',
      periodWeekly: 'Weekly (7 days)',
      periodMonthly: 'Monthly',
      periodCustom: 'Custom range',
      targetLabel: 'Target repetitions',
      endDateLabel: 'End date (optional)',
      addGoalBtn: 'Add Goal',
      activeGoals: 'Your goals',
      achieved: 'Goal reached',
      inProgress: 'In progress',
      deleteGoal: 'Remove',
      emptyGoals: 'No goals configured yet. Create a gentle daily or weekly target above.',
    },
    history: {
      title: 'History & Statistics',
      subtitle: 'Review your daily, weekly, and monthly chanting rhythm over time.',
      today: 'Today',
      thisWeek: 'Last 7 Days',
      thisMonth: 'This Month',
      allTime: 'All Time',
      range7: '7D',
      range30: '30D',
      range90: '90D',
      rangeAll: 'All',
      filterMantra: 'Mantra',
      allMantras: 'All Mantras',
      trendChartTitle: 'Repetition trend',
      malaChartTitle: 'Completed malas',
      perMantraTitle: 'By mantra',
      dateLogTitle: 'Daily log',
      dateCol: 'Date',
      mantraCol: 'Mantra',
      countCol: 'Count',
      malasCol: 'Malas',
      emptyTitle: 'Your chanting journal awaits',
      emptyBody: 'Once you begin counting on the Counter screen, your daily totals and charts will appear here automatically.',
      startJapCta: 'Start Jap',
      exportJson: 'Export JSON',
      exportCsv: 'Export CSV',
      totalMalasWord: 'malas',
    },
    settings: {
      title: 'Settings & Preferences',
      subtitle: 'Customize appearance, mala size, feedback, language, and data.',
      profileTitle: 'Greeting',
      displayNameLabel: 'Display name (optional)',
      displayNamePlaceholder: 'How should we greet you?',
      appearanceTitle: 'Appearance & Theme',
      themeLabel: 'Theme',
      themeLight: 'Warm Ivory',
      themeDark: 'Deep Indigo',
      themeDevotional: 'Devotional',
      bgBlurLabel: 'Ambient glow softness',
      languageLabel: 'Language',
      practiceTitle: 'Mala & Goal Defaults',
      malaSizeLabel: 'Repetitions per mala',
      customMalaPlaceholder: 'Custom (1–1000)',
      dailyGoalLabel: 'Default daily goal',
      feedbackTitle: 'Sound & Touch Feedback',
      soundLabel: 'Soft chime sound',
      soundDesc: 'Plays a subtle bell tone on each tap and a warm chord on mala completion.',
      testSound: 'Test sound',
      vibrationLabel: 'Gentle vibration',
      vibrationDesc: 'Light haptic feedback on supported mobile devices.',
      vibrationUnsupported: 'Vibration is not supported in this browser.',
      dataTitle: 'Data Management',
      exportTitle: 'Download your practice history',
      dangerTitle: 'Erase local & cloud data',
      deleteAllBtn: 'Delete All Data',
      deleteAllTitle: 'Delete all chanting records?',
      deleteAllBody:
        'This permanently clears all your counts, history, custom mantras, and goals from this device (and from your cloud account if signed in). This cannot be undone.',
      confirmDeleteAll: 'Yes, Delete Everything',
      savedNote: 'Preferences are saved automatically.',
    },
  },
  mr: {
    appName: 'नाम जप',
    nav: {
      counter: 'जप काऊंटर',
      history: 'इतिहास',
      goals: 'ध्येय',
      mantras: 'मंत्र',
      settings: 'सेटिंग्ज',
    },
    auth: {
      signIn: 'साइन इन',
      signOut: 'साइन आउट',
      guestMode: 'गेस्ट मोड · या डिव्हाइसवर जतन',
      cloudSynced: 'क्लाउड बॅकअप सुरू',
      syncing: 'सिंक होत आहे...',
      syncError: 'सिंक थांबले आहे',
      syncNow: 'आता बॅकअप घ्या',
      mergePromptTitle: 'या डिव्हाइसवरील प्रगती खात्यात जोडायची का?',
      mergePromptBody:
        'या डिव्हाइसवर तुमची जप प्रगती जतन केलेली आढळली. ती क्लाउड बॅकअपमध्ये एकत्र करायची की पूर्वीचा क्लाउड डेटा लोड करायचा?',
      mergeKeepCloud: 'क्लाउड डेटा लोड करा',
      mergeCombine: 'दोन्ही एकत्र करा',
      privacyNote:
        'आम्ही फक्त तुमची जप आकडेवारी आणि प्राधान्ये जतन करतो. ईमेल, फोन नंबर किंवा इतर वैयक्तिक माहिती डेटाबेसमध्ये साठवली जात नाही.',
      accountHeading: 'खाते आणि क्लाउड बॅकअप',
      accountDesc:
        'गेस्ट मोडमध्ये मोकळेपणाने जप करा किंवा सर्व डिव्हाइसवर डेटा सुरक्षित ठेवण्यासाठी Google ने साइन इन करा.',
    },
    home: {
      welcomeNamed: 'शांत जप साधना, {name}',
      welcomeGuest: 'शांत जप साधना',
      subtitle: 'प्रत्येक नाम जपासाठी सहज स्पर्श करा आणि आपली माळ पूर्ण करा.',
      quickHistory: 'इतिहास पहा',
      quickGoal: 'ध्येय ठरवा',
      quickMantras: 'मंत्र व्यवस्थापित करा',
      tapHint: 'जप करण्यासाठी टॅप करा',
      keyboardHint: 'Space किंवा Enter दाबा',
      sessionCount: 'सध्याचे सत्र',
      todayTotal: 'आजचा एकूण जप',
      allTimeTotal: 'एकूण जप',
      completedMalas: 'पूर्ण झालेल्या माळा',
      malaProgress: 'माळ प्रगती',
      dailyGoal: 'दैनिक ध्येय',
      currentStreak: 'साधनेचे सातत्य',
      days: 'दिवस',
      day: 'दिवस',
      undo: 'मागे घ्या',
      resetSession: 'सत्र रीसेट करा',
      resetConfirmTitle: 'सध्याचे सत्र रीसेट करायचे का?',
      resetConfirmBody:
        'फक्त सध्याच्या सत्राचा आकडा 0 होईल. तुमचा आजचा, मंत्रानुसार आणि एकूण इतिहास सुरक्षित राहील.',
      cancel: 'रद्द करा',
      confirmReset: 'रीसेट करा',
      malaCompleteTitle: 'माळ पूर्ण झाली',
      malaCompleteBody: 'तुम्ही {mantra} चे {size} जप पूर्ण केले.',
      saveSession: 'सत्र जतन करा',
      sessionSaved: 'सत्र इतिहासात जतन केले.',
      nothingToSave: 'सत्र जतन करण्यासाठी किमान एकदा टॅप करा.',
      beadLabel: 'मणी {current} / {size}',
    },
    mantras: {
      title: 'नाम आणि मंत्र',
      subtitle: 'तुम्ही दररोज जपत असलेले नाम निवडा, जोडा किंवा संपादित करा.',
      addTitle: 'नवीन मंत्र जोडा',
      nameLabel: 'मंत्राचे नाव',
      namePlaceholder: 'उदा. Om Namah Shivaya',
      nativeLabel: 'देवनागरी नाव (ऐच्छिक)',
      nativePlaceholder: 'उदा. ॐ नमः शिवाय',
      descLabel: 'थोडक्यात नोंद (ऐच्छिक)',
      descPlaceholder: 'सकाळचा जप किंवा संकल्प',
      addBtn: 'मंत्र जोडा',
      saveBtn: 'बदल जतन करा',
      edit: 'संपादित करा',
      select: 'निवडा',
      selected: 'निवडलेला',
      archive: 'संग्रहित करा',
      restore: 'पुन्हा आणा',
      delete: 'हटवा',
      showArchived: 'संग्रहित मंत्र दाखवा',
      hideArchived: 'संग्रहित मंत्र लपवा',
      totalRepeats: 'जप',
      malasLabel: 'माळा',
      emptyActive: 'सध्या कोणताही सक्रिय मंत्र नाही. वरून नवीन मंत्र जोडा.',
      deleteConfirmTitle: 'हा मंत्र हटवायचा का?',
      deleteConfirmBody:
        'हा मंत्र सक्रिय यादीतून काढला जाईल. पूर्वीची दैनिक नोंद इतिहासात सुरक्षित राहील.',
    },
    goals: {
      title: 'ध्येय आणि सातत्य',
      subtitle: 'नियमित आणि शांत जप साधनेसाठी सहज उद्दिष्टे ठेवा.',
      streakCardTitle: 'सलग साधनेचे दिवस',
      bestStreak: 'सर्वोच्च सातत्य',
      activeDaysTotal: 'एकूण सक्रिय दिवस',
      streakRuleTitle: 'सातत्य (Streak) कसे मोजले जाते',
      streakRuleBody:
        'तुमच्या स्थानिक तारखेनुसार दिवसात किमान 1 जप झाल्यास तो दिवस मोजला जातो. एखादा दिवस राहिल्यास फक्त साखळी थांबते — कोणताही दोष नाही.',
      streakEncouragementZero: 'जेव्हा सोयीचे असेल तेव्हा शांतपणे सुरुवात करा. एका जपानेही आजची साधना सुरू होते.',
      streakEncouragementActive: 'नियमित स्मरण मनाला शांतता आणि स्थिरता देते.',
      createTitle: 'नवीन ध्येय तयार करा',
      goalTitleLabel: 'ध्येयाचे नाव',
      goalTitlePlaceholder: 'उदा. सकाळी 2 माळा',
      mantraScopeLabel: 'मंत्र निवड',
      allMantras: 'सर्व मंत्र एकत्रित',
      periodLabel: 'कालावधी',
      periodDaily: 'दैनिक',
      periodWeekly: 'साप्ताहिक (7 दिवस)',
      periodMonthly: 'मासिक',
      periodCustom: 'इतर कालावधी',
      targetLabel: 'जप संख्या ध्येय',
      endDateLabel: 'अंतिम तारीख (ऐच्छिक)',
      addGoalBtn: 'ध्येय जोडा',
      activeGoals: 'तुमची ध्येये',
      achieved: 'ध्येय पूर्ण',
      inProgress: 'सुरू आहे',
      deleteGoal: 'काढून टाका',
      emptyGoals: 'अद्याप कोणतेही ध्येय जोडलेले नाही. वरून आपले ध्येय ठरवा.',
    },
    history: {
      title: 'इतिहास आणि आकडेवारी',
      subtitle: 'तुमचा दैनिक, साप्ताहिक आणि मासिक जप प्रवास पहा.',
      today: 'आज',
      thisWeek: 'मागील 7 दिवस',
      thisMonth: 'हा महिना',
      allTime: 'एकूण',
      range7: '7 दिवस',
      range30: '30 दिवस',
      range90: '90 दिवस',
      rangeAll: 'सर्व',
      filterMantra: 'मंत्र',
      allMantras: 'सर्व मंत्र',
      trendChartTitle: 'जप प्रगती आलेख',
      malaChartTitle: 'पूर्ण झालेल्या माळा',
      perMantraTitle: 'मंत्रानुसार जप',
      dateLogTitle: 'दैनिक नोंद',
      dateCol: 'तारीख',
      mantraCol: 'मंत्र',
      countCol: 'संख्या',
      malasCol: 'माळा',
      emptyTitle: 'तुमची जप डायरी तयार आहे',
      emptyBody: 'जप काऊंटरवर मोजणी सुरू करताच तुमची दैनंदिन आकडेवारी आणि आलेख येथे दिसतील.',
      startJapCta: 'जप सुरू करा',
      exportJson: 'JSON डाउनलोड',
      exportCsv: 'CSV डाउनलोड',
      totalMalasWord: 'माळा',
    },
    settings: {
      title: 'सेटिंग्ज आणि प्राधान्ये',
      subtitle: 'थीम, माळेचा आकार, ध्वनी, भाषा आणि डेटा व्यवस्थापन.',
      profileTitle: 'स्वागत नाव',
      displayNameLabel: 'तुमचे नाव (ऐच्छिक)',
      displayNamePlaceholder: 'आपले नाव येथे लिहा',
      appearanceTitle: 'देखावा आणि थीम',
      themeLabel: 'थीम निवडा',
      themeLight: 'वॉर्म आयव्हरी',
      themeDark: 'डार्क इंडिगो',
      themeDevotional: 'भक्तिमय',
      bgBlurLabel: 'पार्श्वभूमी तेजाची कोमलता',
      languageLabel: 'भाषा',
      practiceTitle: 'माळ आणि ध्येय मानक',
      malaSizeLabel: 'एका माळेतील मणी',
      customMalaPlaceholder: 'इतर (1–1000)',
      dailyGoalLabel: 'मानक दैनिक ध्येय',
      feedbackTitle: 'ध्वनी आणि कंपन',
      soundLabel: 'मृदू घंटा ध्वनी',
      soundDesc: 'प्रत्येक टॅपवर हलका नाद आणि माळ पूर्ण झाल्यावर शांत ध्वनी.',
      testSound: 'ध्वनी तपासा',
      vibrationLabel: 'हलके कंपन',
      vibrationDesc: 'समर्थित मोबाइल डिव्हाइसवर सौम्य स्पर्श संवेदना.',
      vibrationUnsupported: 'या ब्राउझरमध्ये कंपन सुविधा उपलब्ध नाही.',
      dataTitle: 'डेटा व्यवस्थापन',
      exportTitle: 'तुमचा जप इतिहास डाउनलोड करा',
      dangerTitle: 'सर्व डेटा हटवा',
      deleteAllBtn: 'सर्व डेटा हटवा',
      deleteAllTitle: 'सर्व जप नोंदी हटवायच्या का?',
      deleteAllBody:
        'या डिव्हाइसवरील (आणि लॉगिन असल्यास क्लाउडवरील) सर्व जप संख्या, मंत्र, ध्येय आणि इतिहास कायमस्वरूपी पुसले जातील.',
      confirmDeleteAll: 'होय, सर्व हटवा',
      savedNote: 'तुमची प्राधान्ये आपोआप जतन होतात.',
    },
  },
  hi: {
    appName: 'नाम जप',
    nav: {
      counter: 'काउंटर',
      history: 'इतिहास',
      goals: 'लक्ष्य',
      mantras: 'मंत्र',
      settings: 'सेटिंग्स',
    },
    auth: {
      signIn: 'साइन इन',
      signOut: 'साइन आउट',
      guestMode: 'गेस्ट मोड · इस डिवाइस पर सुरक्षित',
      cloudSynced: 'क्लाउड बैकअप सक्रिय',
      syncing: 'सिंक हो रहा है...',
      syncError: 'सिंक रुका है',
      syncNow: 'अभी बैकअप लें',
      mergePromptTitle: 'स्थानीय प्रगति खाते से जोड़ें?',
      mergePromptBody:
        'इस डिवाइस पर आपकी जप प्रगति मिली है। क्या आप इसे क्लाउड बैकअप में जोड़ना चाहते हैं या पुराना क्लाउड डेटा लोड करना चाहते हैं?',
      mergeKeepCloud: 'क्लाउड डेटा लोड करें',
      mergeCombine: 'दोनों जोड़ें',
      privacyNote:
        'हम केवल आपकी जप गणना और सेटिंग्स सहेजते हैं। ईमेल, फोन नंबर या निजी जानकारी डेटाबेस में संग्रहीत नहीं की जाती।',
      accountHeading: 'खाता और क्लाउड बैकअप',
      accountDesc:
        'गेस्ट मोड में निश्चिंत होकर जप करें या सभी डिवाइस पर सिंक के लिए Google से साइन इन करें।',
    },
    home: {
      welcomeNamed: 'शांत साधना, {name}',
      welcomeGuest: 'शांत साधना',
      subtitle: 'प्रत्येक नाम स्मरण के लिए सहज स्पर्श करें और अपनी माला पूरी करें।',
      quickHistory: 'इतिहास देखें',
      quickGoal: 'लक्ष्य तय करें',
      quickMantras: 'मंत्र प्रबंधन',
      tapHint: 'जप के लिए टैप करें',
      keyboardHint: 'Space या Enter दबाएं',
      sessionCount: 'वर्तमान सत्र',
      todayTotal: 'आज का कुल जप',
      allTimeTotal: 'कुल जप',
      completedMalas: 'पूर्ण मालाएं',
      malaProgress: 'माला प्रगति',
      dailyGoal: 'दैनिक लक्ष्य',
      currentStreak: 'साधना क्रम',
      days: 'दिन',
      day: 'दिन',
      undo: 'पूर्ववत',
      resetSession: 'सत्र रीसेट करें',
      resetConfirmTitle: 'वर्तमान सत्र रीसेट करें?',
      resetConfirmBody:
        'यह केवल वर्तमान सत्र को 0 करेगा। आपका दैनिक, मंत्र और कुल इतिहास सुरक्षित रहेगा।',
      cancel: 'रद्द करें',
      confirmReset: 'रीसेट करें',
      malaCompleteTitle: 'माला पूर्ण हुई',
      malaCompleteBody: 'आपने {mantra} के {size} जप पूरे किए।',
      saveSession: 'सत्र सहेजें',
      sessionSaved: 'सत्र इतिहास में दर्ज हुआ।',
      nothingToSave: 'सहेजने के लिए कम से कम एक बार टैप करें।',
      beadLabel: 'मनका {current} / {size}',
    },
    mantras: {
      title: 'नाम और मंत्र',
      subtitle: 'अपने नियमित नाम चुनें, जोड़ें या संपादित करें।',
      addTitle: 'नया मंत्र जोड़ें',
      nameLabel: 'मंत्र का नाम',
      namePlaceholder: 'जैसे Om Namah Shivaya',
      nativeLabel: 'देवनागरी नाम (वैकल्पिक)',
      nativePlaceholder: 'जैसे ॐ नमः शिवाय',
      descLabel: 'संक्षिप्त टिप्पणी (वैकल्पिक)',
      descPlaceholder: 'प्रातः कालीन जप',
      addBtn: 'मंत्र जोड़ें',
      saveBtn: 'बदलाव सहेजें',
      edit: 'संपादित करें',
      select: 'चुनें',
      selected: 'सक्रिय',
      archive: 'संग्रहित करें',
      restore: 'वापस लाएं',
      delete: 'हटाएं',
      showArchived: 'संग्रहित दिखाएं',
      hideArchived: 'संग्रहित छिपाएं',
      totalRepeats: 'जप',
      malasLabel: 'मालाएं',
      emptyActive: 'कोई सक्रिय मंत्र नहीं है। ऊपर से नया मंत्र जोड़ें।',
      deleteConfirmTitle: 'यह मंत्र हटाएं?',
      deleteConfirmBody:
        'यह मंत्र सक्रिय सूची से हट जाएगा। पिछली दैनिक संख्या इतिहास में बनी रहेगी।',
    },
    goals: {
      title: 'लक्ष्य और क्रम',
      subtitle: 'नियमित और सहज साधना के लिए सरल लक्ष्य निर्धारित करें।',
      streakCardTitle: 'लगातार साधना दिवस',
      bestStreak: 'सर्वश्रेष्ठ क्रम',
      activeDaysTotal: 'कुल सक्रिय दिवस',
      streakRuleTitle: 'क्रम (Streak) कैसे गिना जाता है',
      streakRuleBody:
        'आपकी स्थानीय तारीख में कम से कम 1 जप दर्ज होने पर वह दिन गिना जाता है। बीच में विराम होने पर केवल क्रम रुकता है।',
      streakEncouragementZero: 'जब भी मन हो शांत भाव से शुरुआत करें। एक जप से भी आज का आरंभ होता है।',
      streakEncouragementActive: 'नियमित स्मरण से मन में शांति और स्थिरता आती है।',
      createTitle: 'नया लक्ष्य बनाएं',
      goalTitleLabel: 'लक्ष्य का शीर्षक',
      goalTitlePlaceholder: 'जैसे सुबह 2 माला',
      mantraScopeLabel: 'मंत्र चयन',
      allMantras: 'सभी मंत्र मिलाकर',
      periodLabel: 'अवधि',
      periodDaily: 'दैनिक',
      periodWeekly: 'साप्ताहिक (7 दिन)',
      periodMonthly: 'मासिक',
      periodCustom: 'अन्य अवधि',
      targetLabel: 'लक्ष्य संख्या',
      endDateLabel: 'अंतिम तिथि (वैकल्पिक)',
      addGoalBtn: 'लक्ष्य जोड़ें',
      activeGoals: 'आपके लक्ष्य',
      achieved: 'लक्ष्य पूर्ण',
      inProgress: 'प्रगति पर',
      deleteGoal: 'हटाएं',
      emptyGoals: 'अभी कोई लक्ष्य नहीं है। ऊपर से नया लक्ष्य जोड़ें।',
    },
    history: {
      title: 'इतिहास और सांख्यिकी',
      subtitle: 'अपनी दैनिक, साप्ताहिक और मासिक जप प्रगति देखें।',
      today: 'आज',
      thisWeek: 'पिछले 7 दिन',
      thisMonth: 'इस माह',
      allTime: 'कुल',
      range7: '7 दिन',
      range30: '30 दिन',
      range90: '90 दिन',
      rangeAll: 'सभी',
      filterMantra: 'मंत्र',
      allMantras: 'सभी मंत्र',
      trendChartTitle: 'जप प्रगति चार्ट',
      malaChartTitle: 'पूर्ण मालाएं',
      perMantraTitle: 'मंत्र के अनुसार',
      dateLogTitle: 'दैनिक विवरण',
      dateCol: 'तारीख',
      mantraCol: 'मंत्र',
      countCol: 'संख्या',
      malasCol: 'मालाएं',
      emptyTitle: 'आपकी जप डायरी तैयार है',
      emptyBody: 'काउंटर पर जप शुरू करते ही आपके दैनिक आंकड़े और चार्ट यहां दिखेंगे।',
      startJapCta: 'जप शुरू करें',
      exportJson: 'JSON डाउनलोड',
      exportCsv: 'CSV डाउनलोड',
      totalMalasWord: 'मालाएं',
    },
    settings: {
      title: 'सेटिंग्स और प्राथमिकताएं',
      subtitle: 'थीम, माला का आकार, ध्वनि, भाषा और डेटा नियंत्रण।',
      profileTitle: 'अभिवादन',
      displayNameLabel: 'आपका नाम (वैकल्पिक)',
      displayNamePlaceholder: 'अपना नाम लिखें',
      appearanceTitle: 'थीम और रूप',
      themeLabel: 'थीम',
      themeLight: 'वॉर्म आइवरी',
      themeDark: 'डार्क इंडिगो',
      themeDevotional: 'भक्तिमय',
      bgBlurLabel: 'पृष्ठभूमि आभा की कोमलता',
      languageLabel: 'भाषा',
      practiceTitle: 'माला और लक्ष्य मानक',
      malaSizeLabel: 'एक माला में मनके',
      customMalaPlaceholder: 'अन्य (1–1000)',
      dailyGoalLabel: 'मानक दैनिक लक्ष्य',
      feedbackTitle: 'ध्वनि और कंपन',
      soundLabel: 'कोमल घंटी ध्वनि',
      soundDesc: 'हर टैप पर हल्की ध्वनि और माला पूर्ण होने पर मधुर नाद।',
      testSound: 'ध्वनी जांचें',
      vibrationLabel: 'हल्का कंपन',
      vibrationDesc: 'समर्थित मोबाइल उपकरणों पर हल्की स्पर्श अनुभूति।',
      vibrationUnsupported: 'इस ब्राउज़र में कंपन समर्थित नहीं है।',
      dataTitle: 'डेटा प्रबंधन',
      exportTitle: 'अपना जप इतिहास डाउनलोड करें',
      dangerTitle: 'सभी डेटा हटाएं',
      deleteAllBtn: 'सभी डेटा हटाएं',
      deleteAllTitle: 'सभी जप रिकॉर्ड हटाएं?',
      deleteAllBody:
        'इस डिवाइस (और लॉगिन होने पर क्लाउड) से आपकी सभी संख्याएं, मंत्र, लक्ष्य और इतिहास स्थायी रूप से हट जाएंगे।',
      confirmDeleteAll: 'हां, सब हटाएं',
      savedNote: 'प्राथमिकताएं स्वतः सहेजी जाती हैं।',
    },
  },
};
