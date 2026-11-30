import type { LanguageCode } from "@/types/swarmitra";

export interface TranslationBundle {
  brandName: string;
  brandMeaning: string;
  motto: string;
  supportingText: string;
  selectLanguageHeading: string;
  getStarted: string;
  howItWorksHeading: string;
  steps3: [string, string, string];
  privacyHeading: string;
  privacySession: string;
  privacyAiNotice: string;
  stepperLabels: {
    home: string;
    record: string;
    confirm: string;
    guidance: string;
    letter: string;
  };
  back: string;
  retry: string;
  cancel: string;
  confirmLabel: string;
  startOver: string;
  startOverConfirm: string;
  recordScreen: {
    heading: string;
    instruction: string;
    tapToSpeak: string;
    tapToStop: string;
    listeningStatus: string;
    idleStatus: string;
    stoppingStatus: string;
    liveSpeechLabel: string;
    capturedTextLabel: string;
    typeInsteadHeading: string;
    typeInsteadPlaceholder: string;
    clearAndRetry: string;
    reviewButton: string;
    examplePromptHeading: string;
    examplePromptText: string;
    browserSupportWarning: string;
    languagePackCaveat: string;
    emptyTranscriptError: string;
    errors: {
      unsupported: string;
      permissionDenied: string;
      noSpeech: string;
      audioCapture: string;
      network: string;
      aborted: string;
      unknown: string;
    };
  };
  confirmScreen: {
    heading: string;
    subtitle: string;
    transcriptLabel: string;
    detectedDetailsHeading: string;
    detectedDetailsHelp: string;
    noDetailsDetected: string;
    detailTypes: {
      date: string;
      amount: string;
      number_id: string;
      name: string;
    };
    readAloud: string;
    pauseSpeech: string;
    resumeSpeech: string;
    stopSpeech: string;
    speechPlaying: string;
    speechPaused: string;
    speechUnsupported: string;
    noMatchingVoiceNote: string;
    editTranscript: string;
    saveTranscriptEdit: string;
    recordAgain: string;
    confirmAndContinue: string;
    confirmationCheckboxLabel: string;
    confirmNeededError: string;
  };
  guidanceScreen: {
    heading: string;
    subtitle: string;
    loadingMessage: string;
    listenGuidance: string;
    identifiedProblem: string;
    categoryLabel: string;
    relevantOffice: string;
    recommendedNextSteps: string;
    requiredDocuments: string;
    whatToExplain: string;
    typicalTimeline: string;
    escalationOptions: string;
    officialLinks: string;
    noLinksNote: string;
    uncertainNotice: string;
    addClarificationButton: string;
    generateLetterButton: string;
    aiConfigHint: string;
    followUpChat: {
      heading: string;
      subtitle: string;
      speakQuestion: string;
      stopSpeaking: string;
      typePlaceholder: string;
      sendButton: string;
      thinkingStatus: string;
      listenReply: string;
      suggestions: string[];
    };
  };
  letterScreen: {
    heading: string;
    subtitle: string;
    loadingMessage: string;
    formatBadgeLabel: string;
    subjectLabel: string;
    bodyLabel: string;
    blankWarningBanner: string;
    blankPreviewHeading: string;
    editManuallyToggle: string;
    previewToggle: string;
    missingInfoHeading: string;
    missingInfoComplete: string;
    missingPromptPrefix: string;
    missingPromptSuffix: string;
    speakAnswer: string;
    stopSpeakingAnswer: string;
    typeAnswerPlaceholder: string;
    capturedAnswerHeading: string;
    readBackButton: string;
    confirmAndUpdateLetter: string;
    reenterAnswer: string;
    voiceEditHeading: string;
    voiceEditHelp: string;
    voiceEditExamples: string[];
    speakCommand: string;
    stopCommand: string;
    commandPlaceholder: string;
    applyCommand: string;
    undo: string;
    readLetter: string;
    pendingConfirmHeading: string;
    confirmChangeButton: string;
    actionsHeading: string;
    copyLetter: string;
    copiedSuccess: string;
    copyFailed: string;
    downloadTxt: string;
    downloadWord: string;
    downloadPdf: string;
    downloadFailed: string;
    shareWhatsapp: string;
    shareGmail: string;
    whatsappLongNote: string;
    whatsappOpenNote: string;
    startNewComplaint: string;
    disclaimer: string;
  };
  apiErrors: {
    notConfigured: string;
    authError: string;
    rateLimited: string;
    invalidResponse: string;
    unavailable: string;
    network: string;
  };
}

const EN_BUNDLE: TranslationBundle = {
  brandName: "SwarMitra",
  brandMeaning: "Swar = Voice · Mitra = Friend",
  motto: "Speak your problem. We'll write it right.",
  supportingText:
    "Tell us what happened in your own language. We'll help you understand your next steps and prepare a formal letter.",
  selectLanguageHeading: "Choose your preferred language",
  getStarted: "Get Started",
  howItWorksHeading: "How SwarMitra helps you",
  steps3: [
    "Speak your problem.",
    "Understand what to do next.",
    "Get your formal letter.",
  ],
  privacyHeading: "Session Privacy & AI Notice",
  privacySession:
    "Your complaint details stay in this session. We do not maintain a personal complaint database.",
  privacyAiNotice:
    "Information you submit for AI guidance, letter drafting, or voice editing is processed by the configured Google Gemini service.",
  stepperLabels: {
    home: "Language",
    record: "Speak",
    confirm: "Confirm",
    guidance: "Guidance",
    letter: "Letter",
  },
  back: "Back",
  retry: "Try Again",
  cancel: "Cancel",
  confirmLabel: "Confirm",
  startOver: "Start New Complaint",
  startOverConfirm:
    "Are you sure you want to start a new complaint? Your current session text and letter will be cleared.",
  recordScreen: {
    heading: "Speak Your Problem",
    instruction: "Tell us what happened. Speak naturally in your own language.",
    tapToSpeak: "Tap Microphone to Speak",
    tapToStop: "Tap to Stop Recording",
    listeningStatus: "Recording active — Listening now...",
    idleStatus: "Microphone ready. Tap the button above and speak.",
    stoppingStatus: "Finishing recording...",
    liveSpeechLabel: "Hearing right now",
    capturedTextLabel: "Your spoken or typed complaint",
    typeInsteadHeading: "Prefer typing, or want to add more details?",
    typeInsteadPlaceholder:
      "You can also type or edit your problem here in your own language or English...",
    clearAndRetry: "Clear & Record Again",
    reviewButton: "Review My Problem",
    examplePromptHeading: "Helpful things to mention if you know them",
    examplePromptText:
      "What happened, when it happened, any amount, office or bank name, and any application or reference number.",
    browserSupportWarning:
      "Speech recognition is not supported in this browser or context. You can still type your problem below and use every feature of SwarMitra.",
    languagePackCaveat:
      "Browser speech support varies by device and language pack. Always check your words on the next step.",
    emptyTranscriptError:
      "Please speak or type your problem before continuing.",
    errors: {
      unsupported:
        "This browser does not support voice recognition. Please type your problem below or open SwarMitra in Chrome.",
      permissionDenied:
        "Microphone permission was denied. Please allow microphone access in your browser address bar settings, or type your problem below.",
      noSpeech:
        "No speech was heard. Please move closer to the microphone, tap to speak again, or type below.",
      audioCapture:
        "No working microphone was detected on this device. Please connect a microphone or type your problem below.",
      network:
        "Speech recognition had a network issue. Please check your internet connection and retry, or type below.",
      aborted: "Voice recording was stopped.",
      unknown:
        "Voice recognition encountered an error. You can retry speaking or type your problem below.",
    },
  },
  confirmScreen: {
    heading: "Confirm Your Details",
    subtitle:
      "Please read or listen carefully. Check names, dates, amounts, and reference numbers before continuing.",
    transcriptLabel: "Your complaint description (editable)",
    detectedDetailsHeading: "Important details noticed in your text",
    detectedDetailsHelp:
      "We highlight these automatically so you can verify them. We never change your numbers or names.",
    noDetailsDetected:
      "No specific dates, amounts, or ID numbers were detected yet. You can add them if you have them.",
    detailTypes: {
      date: "Date / Duration",
      amount: "Amount",
      number_id: "Number / ID",
      name: "Name",
    },
    readAloud: "Read Aloud",
    pauseSpeech: "Pause",
    resumeSpeech: "Resume",
    stopSpeech: "Stop",
    speechPlaying: "Reading aloud...",
    speechPaused: "Playback paused",
    speechUnsupported:
      "Audio playback is not available in this browser. Please read the text above directly.",
    noMatchingVoiceNote:
      "Your device does not have a native voice installed for this language; playback may sound accented or silent.",
    editTranscript: "Edit Transcript",
    saveTranscriptEdit: "Done Editing",
    recordAgain: "Record Again",
    confirmAndContinue: "Confirm and Continue",
    confirmationCheckboxLabel:
      "I have reviewed my details and confirm they are accurate.",
    confirmNeededError:
      "Please check the confirmation box above before continuing.",
  },
  guidanceScreen: {
    heading: "Understanding Your Issue & Next Steps",
    subtitle:
      "Here is clear, general guidance based on what you confirmed.",
    loadingMessage: "Analysing your problem and preparing guidance...",
    listenGuidance: "Listen to Guidance",
    identifiedProblem: "Identified Problem",
    categoryLabel: "Issue Category",
    relevantOffice: "Relevant Office or Authority",
    recommendedNextSteps: "Recommended Next Steps",
    requiredDocuments: "Documents You May Need",
    whatToExplain: "What to Explain at the Office",
    typicalTimeline: "Response Timeline Information",
    escalationOptions: "Escalation Options",
    officialLinks: "Official Portals to Check",
    noLinksNote:
      "Please verify the exact address, phone number, or portal on your state or department's official website.",
    uncertainNotice:
      "Your description may need a little more detail to identify the exact department.",
    addClarificationButton: "Add More Details to Transcript",
    generateLetterButton: "Generate My Letter",
    aiConfigHint:
      "Check that LLM_API_KEY and LLM_MODEL are configured on the server.",
    followUpChat: {
      heading: "Continue Voice Conversation",
      subtitle:
        "Ask follow-up questions about documents, office steps, or details before generating your letter.",
      speakQuestion: "Speak Follow-up",
      stopSpeaking: "Stop Mic",
      typePlaceholder: "Ask a follow-up question by voice or typing...",
      sendButton: "Send",
      thinkingStatus: "Thinking of your reply...",
      listenReply: "Listen",
      suggestions: [
        "Which documents should I carry?",
        "What if they don't respond?",
        "Which office should I visit first?",
      ],
    },
  },
  letterScreen: {
    heading: "Your Formal Letter",
    subtitle:
      "Review, fill missing blanks, edit by voice or keyboard, then download or share.",
    loadingMessage: "Drafting your formal letter using only your confirmed facts...",
    formatBadgeLabel: "Letter Format",
    subjectLabel: "Subject",
    bodyLabel: "Formal Letter Body",
    blankWarningBanner:
      "Highlighted [Blank] fields need your details before you submit this letter.",
    blankPreviewHeading: "Highlighted [Blank] check",
    editManuallyToggle: "Edit Manually",
    previewToggle: "View [Blank] Highlights",
    missingInfoHeading: "Missing Information Helper",
    missingInfoComplete:
      "Great! No missing fields were flagged, though you should still read every line carefully.",
    missingPromptPrefix: "Your",
    missingPromptSuffix: "is missing. Would you like to tell us now?",
    speakAnswer: "Speak Answer",
    stopSpeakingAnswer: "Stop Listening",
    typeAnswerPlaceholder: "Or type the missing detail here...",
    capturedAnswerHeading: "Captured detail — please confirm",
    readBackButton: "Read Back",
    confirmAndUpdateLetter: "Confirm & Update Letter",
    reenterAnswer: "Change / Re-enter",
    voiceEditHeading: "Edit Letter by Voice or Text Command",
    voiceEditHelp:
      "Ask to adjust tone, shorten text, undo, read aloud, or update a detail. Numbers and factual edits require your confirmation.",
    voiceEditExamples: [
      "Make it shorter",
      "Make it more formal",
      "Add application number 4521",
      "Change the amount to 5000",
      "Remove the last paragraph",
      "Undo",
      "Read the letter",
    ],
    speakCommand: "Speak Edit Command",
    stopCommand: "Stop Listening",
    commandPlaceholder:
      "Or type a command (e.g., Make it shorter, Add application number 4521)...",
    applyCommand: "Apply Command",
    undo: "Undo",
    readLetter: "Read the Letter",
    pendingConfirmHeading: "Confirm Factual Modification",
    confirmChangeButton: "Confirm & Apply Change",
    actionsHeading: "Use Your Letter",
    copyLetter: "Copy Complete Letter",
    copiedSuccess: "Letter copied to clipboard!",
    copyFailed:
      "Could not copy automatically. Please select the text inside the letter box and copy manually.",
    downloadTxt: "Download .txt",
    downloadWord: "Download Word (.doc)",
    downloadPdf: "Download PDF",
    downloadFailed: "Could not download or print the file in this browser.",
    shareWhatsapp: "Share on WhatsApp",
    shareGmail: "Share via Gmail",
    whatsappLongNote:
      "This letter is long for a WhatsApp link. WhatsApp will open with the text, or you can copy & paste it directly into WhatsApp.",
    whatsappOpenNote:
      "Opening WhatsApp only prepares your message — SwarMitra never sends letters on your behalf.",
    startNewComplaint: "Start a New Complaint",
    disclaimer:
      "SwarMitra helps you prepare formal letters and understand general next steps. It does not provide legal advice or submit applications on your behalf. Please verify official requirements before submitting your letter.",
  },
  apiErrors: {
    notConfigured:
      "AI service is not configured on the server. Please set LLM_API_KEY and LLM_MODEL in your environment.",
    authError:
      "The configured Gemini API key was rejected. Please verify LLM_API_KEY and try again.",
    rateLimited:
      "The AI service is temporarily busy. Please wait a few seconds and tap Try Again.",
    invalidResponse:
      "The AI returned an unexpected format. Please tap Try Again to regenerate safely.",
    unavailable:
      "Could not reach the AI service right now. Check your internet connection and try again.",
    network:
      "Network request failed. Please check your connection and try again.",
  },
};

const TE_BUNDLE: TranslationBundle = {
  brandName: "SwarMitra (స్వరమిత్ర)",
  brandMeaning: "స్వరం = Voice · మిత్ర = Friend",
  motto: "మీ సమస్యను మాట్లాడండి. మేము సరైన లేఖ రాస్తాము.",
  supportingText:
    "జరిగిన విషయాన్ని మీ స్వంత భాషలో చెప్పండి. తదుపరి ఏమి చేయాలో తెలుసుకోవడానికి మరియు అధికారిక ఆంగ్ల లేఖ సిద్ధం చేయడానికి మేము సహాయం చేస్తాము.",
  selectLanguageHeading: "మీ భాషను ఎంచుకోండి",
  getStarted: "ప్రారంభించండి (Get Started)",
  howItWorksHeading: "స్వరమిత్ర ఎలా సహాయపడుతుంది",
  steps3: [
    "మీ సమస్యను మాట్లాడండి.",
    "తదుపరి ఏమి చేయాలో తెలుసుకోండి.",
    "మీ అధికారిక లేఖను పొందండి.",
  ],
  privacyHeading: "గోప్యత మరియు AI సమాచారం",
  privacySession:
    "మీ ఫిర్యాదు వివరాలు ఈ సెషన్‌లో మాత్రమే ఉంటాయి. మేము వ్యక్తిగత ఫిర్యాదు డేటాబేస్‌ను నిల్వ చేయము.",
  privacyAiNotice:
    "AI మార్గదర్శకత్వం, లేఖ తయారీ లేదా వాయిస్ ఎడిటింగ్ కోసం మీరు ఇచ్చే సమాచారం Google Gemini సేవ ద్వారా ప్రాసెస్ చేయబడుతుంది.",
  stepperLabels: {
    home: "భాష",
    record: "మాట్లాడండి",
    confirm: "నిర్ధారణ",
    guidance: "మార్గదర్శకం",
    letter: "లేఖ",
  },
  back: "వెనుకకు",
  retry: "మళ్ళీ ప్రయత్నించండి",
  cancel: "రద్దు చేయండి",
  confirmLabel: "నిర్ధారించండి",
  startOver: "కొత్త ఫిర్యాదు ప్రారంభించండి",
  startOverConfirm:
    "కొత్త ఫిర్యాదు ప్రారంభించాలా? ప్రస్తుత సెషన్ వివరాలు మరియు లేఖ క్లియర్ అవుతాయి.",
  recordScreen: {
    heading: "మీ సమస్యను చెప్పండి",
    instruction: "ఏమి జరిగిందో మీ స్వంత భాషలో సహజంగా మాట్లాడండి.",
    tapToSpeak: "మాట్లాడటానికి మైక్ నొక్కండి",
    tapToStop: "ఆపడానికి మళ్ళీ నొక్కండి",
    listeningStatus: "రికార్డింగ్ కొనసాగుతోంది — వింటున్నాము...",
    idleStatus: "మైక్రోఫోన్ సిద్ధంగా ఉంది. పై బటన్ నొక్కి మాట్లాడండి.",
    stoppingStatus: "రికార్డింగ్ ముగుస్తోంది...",
    liveSpeechLabel: "ఇప్పుడు వినబడుతున్న మాటలు",
    capturedTextLabel: "మీరు చెప్పిన లేదా టైప్ చేసిన సమస్య",
    typeInsteadHeading: "టైప్ చేయాలా లేదా మరిన్ని వివరాలు జోడించాలా?",
    typeInsteadPlaceholder:
      "మీరు ఇక్కడ మీ సమస్యను తెలుగు లేదా ఆంగ్లంలో టైప్ చేయవచ్చు లేదా మార్చవచ్చు...",
    clearAndRetry: "క్లియర్ చేసి మళ్ళీ మాట్లాడండి",
    reviewButton: "నా సమస్యను సమీక్షించండి",
    examplePromptHeading: "తెలిస్తే ఈ వివరాలు చెప్పడం మంచిది",
    examplePromptText:
      "ఏమి జరిగింది, ఎప్పుడు జరిగింది, ఎంత మొత్తం, ఏ బ్యాంకు లేదా కార్యాలయం, మరియు దరఖాస్తు/రిఫరెన్స్ నంబర్.",
    browserSupportWarning:
      "ఈ బ్రౌజర్‌లో వాయిస్ గుర్తింపు అందుబాటులో లేదు. మీరు క్రింద టైప్ చేసి అన్ని సేవలను ఉపయోగించవచ్చు.",
    languagePackCaveat:
      "వాయిస్ గుర్తింపు మీ బ్రౌజర్ మరియు ఫోన్ సెట్టింగ్‌లపై ఆధారపడి ఉంటుంది. తదుపరి స్క్రీన్‌లో పదాలను తప్పక సరిచూడండి.",
    emptyTranscriptError:
      "దయచేసి కొనసాగే ముందు మీ సమస్యను మాట్లాడండి లేదా టైప్ చేయండి.",
    errors: {
      unsupported:
        "ఈ బ్రౌజర్ వాయిస్ గుర్తింపుకు మద్దతు ఇవ్వదు. దయచేసి క్రింద టైప్ చేయండి లేదా Chrome బ్రౌజర్‌లో తెరవండి.",
      permissionDenied:
        "మైక్రోఫోన్ అనుమతి నిరాకరించబడింది. బ్రౌజర్ సెట్టింగ్‌లలో మైక్ అనుమతి ఇవ్వండి లేదా క్రింద టైప్ చేయండి.",
      noSpeech:
        "మాట వినబడలేదు. దయచేసి మైక్‌కు దగ్గరగా మాట్లాడండి లేదా క్రింద టైప్ చేయండి.",
      audioCapture:
        "మైక్రోఫోన్ కనుగొనబడలేదు. దయచేసి మైక్ కనెక్ట్ చేయండి లేదా క్రింద టైప్ చేయండి.",
      network:
        "వాయిస్ గుర్తింపులో నెట్‌వర్క్ సమస్య వచ్చింది. ఇంటర్నెట్ చూసుకొని మళ్ళీ ప్రయత్నించండి లేదా టైప్ చేయండి.",
      aborted: "వాయిస్ రికార్డింగ్ ఆపబడింది.",
      unknown:
        "వాయిస్ గుర్తింపులో లోపం వచ్చింది. మళ్ళీ మాట్లాడండి లేదా క్రింద టైప్ చేయండి.",
    },
  },
  confirmScreen: {
    heading: "మీ వివరాలను నిర్ధారించండి",
    subtitle:
      "దయచేసి జాగ్రత్తగా చదవండి లేదా వినండి. పేర్లు, తేదీలు, మొత్తాలు, నంబర్లు సరిగ్గా ఉన్నాయో చూడండి.",
    transcriptLabel: "మీ సమస్య వివరాలు (మార్చుకోవచ్చు)",
    detectedDetailsHeading: "గుర్తించిన ముఖ్య వివరాలు",
    detectedDetailsHelp:
      "మీరు సులభంగా సరిచూసుకోవడానికి వీటిని హైలైట్ చేశాము. మేము మీ నంబర్లు లేదా పేర్లను మార్చము.",
    noDetailsDetected:
      "తేదీలు, మొత్తాలు లేదా దరఖాస్తు నంబర్లు కనిపించలేదు. మీ వద్ద ఉంటే జోడించవచ్చు.",
    detailTypes: {
      date: "తేదీ / కాలం",
      amount: "మొత్తం",
      number_id: "నంబర్ / ID",
      name: "పేరు",
    },
    readAloud: "చదివి వినిపించండి",
    pauseSpeech: "ఆపు (Pause)",
    resumeSpeech: "కొనసాగించు",
    stopSpeech: "పూర్తిగా ఆపు",
    speechPlaying: "చదివి వినిపిస్తున్నాము...",
    speechPaused: "వినిపించడం తాత్కాలికంగా ఆపబడింది",
    speechUnsupported:
      "ఈ బ్రౌజర్‌లో వాయిస్ ప్లేబ్యాక్ అందుబాటులో లేదు. దయచేసి పై టెక్స్ట్ చదవండి.",
    noMatchingVoiceNote:
      "మీ పరికరంలో తెలుగు వాయిస్ ఇన్‌స్టాల్ కాకపోతే శబ్దం స్పష్టంగా రాకపోవచ్చు.",
    editTranscript: "వివరాలు మార్చండి",
    saveTranscriptEdit: "మార్పు పూర్తయింది",
    recordAgain: "మళ్ళీ మాట్లాడండి",
    confirmAndContinue: "నిర్ధారించి కొనసాగండి",
    confirmationCheckboxLabel:
      "నా వివరాలు అన్నీ చదివాను మరియు అవి సరిగ్గా ఉన్నాయని నిర్ధారిస్తున్నాను.",
    confirmNeededError:
      "కొనసాగే ముందు దయచేసి పై నిర్ధారణ బాక్స్‌ను టిక్ చేయండి.",
  },
  guidanceScreen: {
    heading: "సమస్య వివరణ మరియు తదుపరి చర్యలు",
    subtitle: "మీరు నిర్ధారించిన వివరాల ఆధారంగా సాధారణ మార్గదర్శకత్వం.",
    loadingMessage: "మీ సమస్యను పరిశీలించి మార్గదర్శకాలు సిద్ధం చేస్తున్నాము...",
    listenGuidance: "మార్గదర్శకాన్ని వినండి",
    identifiedProblem: "గుర్తించిన సమస్య",
    categoryLabel: "సమస్య విభాగం",
    relevantOffice: "సంప్రదించవలసిన కార్యాలయం / అధికారి",
    recommendedNextSteps: "తదుపరి చేయవలసిన పనులు",
    requiredDocuments: "అవసరమయ్యే పత్రాలు",
    whatToExplain: "కార్యాలయంలో ఏమి చెప్పాలి",
    typicalTimeline: "సమాధాన సమయం గురించిన సమాచారం",
    escalationOptions: "పై అధికారులకు ఫిర్యాదు మార్గాలు",
    officialLinks: "అధికారిక వెబ్‌సైట్లు",
    noLinksNote:
      "దయచేసి ఖచ్చితమైన చిరునామా, ఫోన్ నంబర్ మరియు నియమాల కోసం సంబంధిత అధికారిక వెబ్‌సైట్‌ను చూడండి.",
    uncertainNotice:
      "సరైన విభాగాన్ని నిర్ధారించడానికి కొంచెం మరిన్ని వివరాలు అవసరం కావచ్చు.",
    addClarificationButton: "మరిన్ని వివరాలు జోడించండి",
    generateLetterButton: "నా లేఖను రూపొందించండి",
    aiConfigHint:
      "సర్వర్‌లో LLM_API_KEY మరియు LLM_MODEL సెట్టింగ్‌లు ఉన్నాయో సరిచూడండి.",
    followUpChat: {
      heading: "తదుపరి వాయిస్ సంభాషణ కొనసాగించండి",
      subtitle:
        "లేఖ తయారు చేసే ముందు పత్రాలు, కార్యాలయ వివరాలపై మరిన్ని ప్రశ్నలు అడగండి.",
      speakQuestion: "మాట్లాడి అడగండి",
      stopSpeaking: "మైక్ ఆపండి",
      typePlaceholder: "వాయిస్ లేదా టైపింగ్ ద్వారా తదుపరి ప్రశ్న అడగండి...",
      sendButton: "పంపండి",
      thinkingStatus: "సమాధానం సిద్ధం చేస్తున్నాము...",
      listenReply: "వినండి",
      suggestions: [
        "ఏ పత్రాలు తీసుకెళ్లాలి?",
        "వారు స్పందించకపోతే ఏమి చేయాలి?",
        "ముందు ఏ కార్యాలయానికి వెళ్లాలి?",
      ],
    },
  },
  letterScreen: {
    heading: "మీ అధికారిక లేఖ",
    subtitle:
      "సరిచూడండి, ఖాళీలను పూరించండి, వాయిస్ లేదా కీబోర్డ్‌తో మార్చండి, ఆపై డౌన్‌లోడ్ లేదా షేర్ చేయండి.",
    loadingMessage: "మీరు ఇచ్చిన నిజమైన వివరాలతో మాత్రమే అధికారిక లేఖను రాస్తున్నాము...",
    formatBadgeLabel: "లేఖ నమూనా",
    subjectLabel: "విషయం (Subject)",
    bodyLabel: "లేఖ పూర్తి పాఠం",
    blankWarningBanner:
      "పసుపు రంగులో ఉన్న [Blank] ఖాళీలలో మీ వివరాలను సమర్పించే ముందు తప్పక పూరించండి.",
    blankPreviewHeading: "[Blank] ఖాళీల పరిశీలన",
    editManuallyToggle: "స్వయంగా మార్చండి",
    previewToggle: "[Blank] హైలైట్ చూడండి",
    missingInfoHeading: "తప్పిపోయిన వివరాల సహాయకుడు",
    missingInfoComplete:
      "బాగుంది! ముఖ్యమైన ఖాళీలేవీ లేవు. అయినప్పటికీ ప్రతి వాక్యాన్ని ఒకసారి చదవండి.",
    missingPromptPrefix: "మీ",
    missingPromptSuffix: "వివరం లేదు. ఇప్పుడు చెప్పాలనుకుంటున్నారా?",
    speakAnswer: "సమాధానం మాట్లాడండి",
    stopSpeakingAnswer: "వినడం ఆపండి",
    typeAnswerPlaceholder: "లేదా ఇక్కడ టైప్ చేయండి...",
    capturedAnswerHeading: "తీసుకున్న వివరం — దయచేసి నిర్ధారించండి",
    readBackButton: "మళ్ళీ వినిపించు",
    confirmAndUpdateLetter: "నిర్ధారించి లేఖలో చేర్చండి",
    reenterAnswer: "మార్చి మళ్ళీ ఇవ్వండి",
    voiceEditHeading: "వాయిస్ లేదా టెక్స్ట్ ద్వారా లేఖను మార్చండి",
    voiceEditHelp:
      "లేఖను చిన్నదిగా చేయమని, అండు చేయమని, చదవమని లేదా వివరం జోడించమని చెప్పండి. నంబర్లు మారే ముందు మీ అనుమతి అడుగుతాము.",
    voiceEditExamples: [
      "Make it shorter",
      "Make it more formal",
      "Add application number 4521",
      "Change the amount to 5000",
      "Remove the last paragraph",
      "Undo",
      "Read the letter",
    ],
    speakCommand: "మార్పు ఆదేశం మాట్లాడండి",
    stopCommand: "వినడం ఆపండి",
    commandPlaceholder: "లేదా మార్పు ఆదేశం ఇక్కడ టైప్ చేయండి...",
    applyCommand: "మార్పు వర్తింపజేయండి",
    undo: "వెనక్కి (Undo)",
    readLetter: "లేఖను చదివి వినిపించు",
    pendingConfirmHeading: "ముఖ్యమైన మార్పు నిర్ధారణ",
    confirmChangeButton: "నిర్ధారించి మార్చండి",
    actionsHeading: "మీ లేఖను ఉపయోగించండి",
    copyLetter: "పూర్తి లేఖను కాపీ చేయండి",
    copiedSuccess: "లేఖ క్లిప్‌బోర్డ్‌లోకి కాపీ అయింది!",
    copyFailed: "స్వయంగా కాపీ కాలేదు. దయచేసి లేఖ బాక్స్‌లో సెలెక్ట్ చేసి కాపీ చేయండి.",
    downloadTxt: ".txt డౌన్‌లోడ్",
    downloadWord: "Word (.doc) డౌన్‌లోడ్",
    downloadPdf: "PDF డౌన్‌లోడ్",
    downloadFailed: "ఈ బ్రౌజర్‌లో ఫైల్ డౌన్‌లోడ్ సాధ్యం కాలేదు.",
    shareWhatsapp: "WhatsApp ద్వారా షేర్",
    shareGmail: "Gmail ద్వారా షేర్",
    whatsappLongNote:
      "లేఖ పొడవుగా ఉంది. WhatsApp తెరుచుకుంటుంది, లేదా మీరు లేఖను కాపీ చేసి WhatsApp‌లో పేస్ట్ చేయవచ్చు.",
    whatsappOpenNote:
      "WhatsApp తెరవడం మీ మెసేజ్‌ను సిద్ధం మాత్రమే చేస్తుంది — స్వరమిత్ర మీ తరఫున పంపదు.",
    startNewComplaint: "కొత్త ఫిర్యాదు ప్రారంభించండి",
    disclaimer:
      "SwarMitra helps you prepare formal letters and understand general next steps. It does not provide legal advice or submit applications on your behalf. Please verify official requirements before submitting your letter. (స్వరమిత్ర మీకు లేఖలు సిద్ధం చేయడానికి మాత్రమే సహాయపడుతుంది; న్యాయ సలహా ఇవ్వదు మరియు మీ తరఫున దరఖాస్తులు సమర్పించదు.)",
  },
  apiErrors: {
    notConfigured:
      "సర్వర్‌లో AI సేవ సెటప్ కాలేదు. దయచేసి LLM_API_KEY మరియు LLM_MODEL సెట్ చేయండి.",
    authError: "Gemini API కీ చెల్లలేదు. దయచేసి LLM_API_KEY ని సరిచూడండి.",
    rateLimited:
      "AI సేవ ప్రస్తుతం బిజీగా ఉంది. కొన్ని సెకన్లు ఆగి మళ్ళీ ప్రయత్నించండి.",
    invalidResponse:
      "AI నుండి సరైన ఫార్మాట్ రాలేదు. దయచేసి మళ్ళీ ప్రయత్నించండి.",
    unavailable:
      "AI సేవను సంప్రదించలేకపోయాము. ఇంటర్నెట్ కనెక్షన్ సరిచూసి ప్రయత్నించండి.",
    network: "నెట్‌వర్క్ లోపం వచ్చింది. దయచేసి మళ్ళీ ప్రయత్నించండి.",
  },
};

const HI_BUNDLE: TranslationBundle = {
  brandName: "SwarMitra (स्वरमित्र)",
  brandMeaning: "स्वर = आवाज़ · मित्र = दोस्त",
  motto: "अपनी समस्या बोलिए। हम सही पत्र लिखेंगे।",
  supportingText:
    "जो हुआ उसे अपनी भाषा में बताइए। हम आपको अगले कदम समझने और एक औपचारिक अंग्रेज़ी पत्र तैयार करने में मदद करेंगे।",
  selectLanguageHeading: "अपनी भाषा चुनें",
  getStarted: "शुरू करें (Get Started)",
  howItWorksHeading: "स्वरमित्र कैसे मदद करता है",
  steps3: [
    "अपनी समस्या बोलकर बताएं।",
    "आगे क्या करना है समझें।",
    "अपना औपचारिक पत्र पाएं।",
  ],
  privacyHeading: "गोपनीयता और AI जानकारी",
  privacySession:
    "आपकी शिकायत का विवरण केवल इसी सत्र में रहता है। हम कोई व्यक्तिगत शिकायत डेटाबेस नहीं रखते।",
  privacyAiNotice:
    "AI मार्गदर्शन, पत्र निर्माण या वॉयस एडिटिंग के लिए दी गई जानकारी Google Gemini सेवा द्वारा प्रोसेस की जाती है।",
  stepperLabels: {
    home: "भाषा",
    record: "बोलें",
    confirm: "पुष्टि",
    guidance: "मार्गदर्शन",
    letter: "पत्र",
  },
  back: "वापस",
  retry: "फिर प्रयास करें",
  cancel: "रद्द करें",
  confirmLabel: "पुष्टि करें",
  startOver: "नई शिकायत शुरू करें",
  startOverConfirm:
    "क्या आप नई शिकायत शुरू करना चाहते हैं? वर्तमान सत्र का विवरण और पत्र हट जाएगा।",
  recordScreen: {
    heading: "अपनी समस्या बोलिए",
    instruction: "क्या हुआ, अपनी भाषा में सहजता से बताइए।",
    tapToSpeak: "बोलने के लिए माइक दबाएं",
    tapToStop: "रोकने के लिए फिर दबाएं",
    listeningStatus: "रिकॉर्डिंग चालू है — सुन रहे हैं...",
    idleStatus: "माइक्रोफ़ोन तैयार है। ऊपर बटन दबाएं और बोलें।",
    stoppingStatus: "रिकॉर्डिंग समाप्त हो रही है...",
    liveSpeechLabel: "अभी सुना जा रहा है",
    capturedTextLabel: "आपकी बोली या लिखी हुई समस्या",
    typeInsteadHeading: "टाइप करना चाहते हैं या कुछ और जोड़ना है?",
    typeInsteadPlaceholder:
      "आप यहाँ अपनी भाषा या अंग्रेज़ी में समस्या लिख या बदल सकते हैं...",
    clearAndRetry: "साफ़ करें और फिर बोलें",
    reviewButton: "मेरी समस्या देखें",
    examplePromptHeading: "यदि पता हो तो ये बातें ज़रूर बताएं",
    examplePromptText:
      "क्या हुआ, कब हुआ, कितनी राशि है, बैंक या कार्यालय का नाम, और आवेदन या रेफरेंस नंबर।",
    browserSupportWarning:
      "इस ब्राउज़र में वॉयस पहचान उपलब्ध नहीं है। आप नीचे टाइप करके स्वरमित्र की सभी सुविधाएं उपयोग कर सकते हैं।",
    languagePackCaveat:
      "वॉयस पहचान ब्राउज़र और डिवाइस के भाषा पैक पर निर्भर करती है। अगले चरण में अपने शब्द ज़रूर जांचें।",
    emptyTranscriptError:
      "आगे बढ़ने से पहले कृपया अपनी समस्या बोलें या लिखें।",
    errors: {
      unsupported:
        "यह ब्राउज़र वॉयस पहचान सपोर्ट नहीं करता। कृपया नीचे टाइप करें या Chrome में खोलें।",
      permissionDenied:
        "माइक्रोफ़ोन की अनुमति नहीं मिली। ब्राउज़र सेटिंग से अनुमति दें या नीचे टाइप करें।",
      noSpeech:
        "कोई आवाज़ नहीं सुनाई दी। माइक के पास आकर फिर बोलें या नीचे लिखें।",
      audioCapture:
        "डिवाइस में माइक्रोफ़ोन नहीं मिला। कृपया माइक जोड़ें या नीचे टाइप करें।",
      network:
        "वॉयस पहचान में नेटवर्क समस्या हुई। इंटरनेट जांचें और फिर कोशिश करें या टाइप करें।",
      aborted: "रिकॉर्डिंग रोकी गई।",
      unknown:
        "वॉयस पहचान में समस्या आई। फिर से बोलें या नीचे टाइप करें।",
    },
  },
  confirmScreen: {
    heading: "अपना विवरण जांचें और पुष्टि करें",
    subtitle:
      "कृपया ध्यान से पढ़ें या सुनें। नाम, तारीख, राशि और नंबर सही हैं या नहीं, जांच लें।",
    transcriptLabel: "आपकी समस्या का विवरण (संपादन योग्य)",
    detectedDetailsHeading: "आपके पाठ में पहचानी गई मुख्य बातें",
    detectedDetailsHelp:
      "जांच की सुविधा के लिए इन्हें हाइलाइट किया गया है। हम आपके नंबर या नाम अपने आप नहीं बदलते।",
    noDetailsDetected:
      "अभी कोई तारीख, राशि या आवेदन नंबर नहीं मिला। यदि आपके पास है तो जोड़ सकते हैं।",
    detailTypes: {
      date: "तारीख / अवधि",
      amount: "राशि",
      number_id: "नंबर / ID",
      name: "नाम",
    },
    readAloud: "पढ़कर सुनाएं",
    pauseSpeech: "रोकें (Pause)",
    resumeSpeech: "जारी रखें",
    stopSpeech: "बंद करें",
    speechPlaying: "पढ़कर सुना रहे हैं...",
    speechPaused: "आवाज़ रोकी गई है",
    speechUnsupported:
      "इस ब्राउज़र में ऑडियो प्लेबैक उपलब्ध नहीं है। कृपया ऊपर लिखा पाठ पढ़ें।",
    noMatchingVoiceNote:
      "आपके डिवाइस पर हिन्दी की आवाज़ उपलब्ध नहीं होने पर उच्चारण अलग लग सकता है।",
    editTranscript: "पाठ सुधारें",
    saveTranscriptEdit: "सुधार पूरा हुआ",
    recordAgain: "फिर से बोलें",
    confirmAndContinue: "पुष्टि करें और आगे बढ़ें",
    confirmationCheckboxLabel:
      "मैंने अपना विवरण पढ़ लिया है और पुष्टि करता/करती हूँ कि यह सही है।",
    confirmNeededError:
      "आगे बढ़ने से पहले कृपया ऊपर पुष्टि बॉक्स पर टिक करें।",
  },
  guidanceScreen: {
    heading: "आपकी समस्या और अगले कदम",
    subtitle: "आपके द्वारा पुष्टि किए गए विवरण के आधार पर सामान्य मार्गदर्शन।",
    loadingMessage: "आपकी समस्या समझकर मार्गदर्शन तैयार किया जा रहा है...",
    listenGuidance: "मार्गदर्शन सुनें",
    identifiedProblem: "पहचानी गई समस्या",
    categoryLabel: "समस्या श्रेणी",
    relevantOffice: "संबंधित कार्यालय या अधिकारी",
    recommendedNextSteps: "सुझाए गए अगले कदम",
    requiredDocuments: "संभावित आवश्यक दस्तावेज़",
    whatToExplain: "कार्यालय में क्या बताएं",
    typicalTimeline: "समय-सीमा की जानकारी",
    escalationOptions: "उच्च शिकायत विकल्प",
    officialLinks: "आधिकारिक वेबसाइटें",
    noLinksNote:
      "कृपया सटीक पता, फोन नंबर और नियम के लिए संबंधित विभाग की आधिकारिक वेबसाइट जांचें।",
    uncertainNotice:
      "सही विभाग पहचानने के लिए थोड़ी और जानकारी की आवश्यकता हो सकती है।",
    addClarificationButton: "विवरण में जानकारी जोड़ें",
    generateLetterButton: "मेरा पत्र तैयार करें",
    aiConfigHint:
      "जांचें कि सर्वर पर LLM_API_KEY और LLM_MODEL सेट हैं।",
    followUpChat: {
      heading: "आगे की वॉयस बातचीत जारी रखें",
      subtitle:
        "पत्र बनाने से पहले दस्तावेज़ों या कार्यालय प्रक्रिया के बारे में और सवाल पूछें।",
      speakQuestion: "बोलकर पूछें",
      stopSpeaking: "माइक रोकें",
      typePlaceholder: "बोलकर या लिखकर अगला सवाल पूछें...",
      sendButton: "भेजें",
      thinkingStatus: "जवाब तैयार हो रहा है...",
      listenReply: "सुनें",
      suggestions: [
        "कौन से दस्तावेज़ ले जाने होंगे?",
        "यदि जवाब न मिले तो क्या करें?",
        "पहले किस कार्यालय में जाएं?",
      ],
    },
  },
  letterScreen: {
    heading: "आपका औपचारिक पत्र",
    subtitle:
      "पत्र जांचें, छूटे हुए [Blank] भरें, आवाज़ या कीबोर्ड से बदलें, फिर डाउनलोड या शेयर करें।",
    loadingMessage: "केवल आपके दिए गए तथ्यों से औपचारिक पत्र लिखा जा रहा है...",
    formatBadgeLabel: "पत्र प्रारूप",
    subjectLabel: "विषय (Subject)",
    bodyLabel: "औपचारिक पत्र",
    blankWarningBanner:
      "पीले रंग के [Blank] स्थानों में जमा करने से पहले अपनी सही जानकारी ज़रूर भरें।",
    blankPreviewHeading: "[Blank] जांच दृश्य",
    editManuallyToggle: "हाथ से बदलें",
    previewToggle: "[Blank] हाइलाइट देखें",
    missingInfoHeading: "छूटी हुई जानकारी जोड़ें",
    missingInfoComplete:
      "बढ़िया! कोई बड़ी कमी नहीं दिखी, फिर भी पूरा पत्र ध्यान से पढ़ें।",
    missingPromptPrefix: "आपका",
    missingPromptSuffix: "उपलब्ध नहीं है। क्या आप अभी बताना चाहेंगे?",
    speakAnswer: "बोलकर बताएं",
    stopSpeakingAnswer: "सुनना बंद करें",
    typeAnswerPlaceholder: "या यहाँ जानकारी लिखें...",
    capturedAnswerHeading: "दर्ज जानकारी — कृपया पुष्टि करें",
    readBackButton: "वापस सुनें",
    confirmAndUpdateLetter: "पुष्टि करें और पत्र अपडेट करें",
    reenterAnswer: "बदलें / फिर दें",
    voiceEditHeading: "आवाज़ या टेक्स्ट आदेश से पत्र बदलें",
    voiceEditHelp:
      "पत्र छोटा करने, औपचारिक करने, Undo करने या विवरण जोड़ने को कहें। संख्या या तथ्य बदलने से पहले पुष्टि ली जाएगी।",
    voiceEditExamples: [
      "Make it shorter",
      "Make it more formal",
      "Add application number 4521",
      "Change the amount to 5000",
      "Remove the last paragraph",
      "Undo",
      "Read the letter",
    ],
    speakCommand: "बोलकर आदेश दें",
    stopCommand: "सुनना बंद करें",
    commandPlaceholder: "या यहाँ आदेश लिखें...",
    applyCommand: "आदेश लागू करें",
    undo: "वापस लें (Undo)",
    readLetter: "पत्र पढ़कर सुनाएं",
    pendingConfirmHeading: "तथ्यात्मक बदलाव की पुष्टि",
    confirmChangeButton: "पुष्टि करें और बदलाव लागू करें",
    actionsHeading: "अपने पत्र का उपयोग करें",
    copyLetter: "पूरा पत्र कॉपी करें",
    copiedSuccess: "पत्र कॉपी हो गया!",
    copyFailed:
      "स्वतः कॉपी नहीं हो सका। कृपया पत्र बॉक्स से टेक्स्ट चुनकर कॉपी करें।",
    downloadTxt: ".txt डाउनलोड",
    downloadWord: "Word (.doc) डाउनलोड",
    downloadPdf: "PDF डाउनलोड",
    downloadFailed: "इस ब्राउज़र में फ़ाइल डाउनलोड नहीं हो सकी।",
    shareWhatsapp: "WhatsApp पर शेयर करें",
    shareGmail: "Gmail पर शेयर करें",
    whatsappLongNote:
      "पत्र थोड़ा लंबा है। WhatsApp खुलने पर यदि पाठ कट जाए तो पत्र कॉपी करके पेस्ट करें।",
    whatsappOpenNote:
      "WhatsApp खोलने से केवल संदेश तैयार होता है — स्वरमित्र आपकी ओर से शिकायत जमा नहीं करता।",
    startNewComplaint: "नई शिकायत शुरू करें",
    disclaimer:
      "SwarMitra helps you prepare formal letters and understand general next steps. It does not provide legal advice or submit applications on your behalf. Please verify official requirements before submitting your letter. (स्वरमित्र केवल पत्र तैयार करने में मदद करता है; यह कानूनी सलाह नहीं देता और आपकी ओर से आवेदन जमा नहीं करता।)",
  },
  apiErrors: {
    notConfigured:
      "सर्वर पर AI सेवा कॉन्फ़िगर नहीं है। कृपया LLM_API_KEY और LLM_MODEL सेट करें।",
    authError:
      "Gemini API कुंजी अस्वीकृत हुई। कृपया LLM_API_KEY जांचें।",
    rateLimited:
      "AI सेवा अभी व्यस्त है। कुछ सेकंड बाद फिर प्रयास करें।",
    invalidResponse:
      "AI से सही प्रारूप प्राप्त नहीं हुआ। कृपया फिर प्रयास करें।",
    unavailable:
      "AI सेवा से संपर्क नहीं हो सका। इंटरनेट जांचकर फिर प्रयास करें।",
    network: "नेटवर्क त्रुटि हुई। कृपया पुनः प्रयास करें।",
  },
};

const TA_BUNDLE: TranslationBundle = {
  brandName: "SwarMitra (ஸ்வரமித்ரா)",
  brandMeaning: "ஸ்வரம் = குரல் · மித்ரா = நண்பன்",
  motto: "உங்கள் பிரச்சனையைப் பேசுங்கள். நாங்கள் சரியாக எழுதுகிறோம்.",
  supportingText:
    "நடந்ததை உங்கள் சொந்த மொழியில் சொல்லுங்கள். அடுத்த படிகளைப் புரிந்துகொள்ளவும், முறையான ஆங்கிலக் கடிதம் தயாரிக்கவும் நாங்கள் உதவுவோம்.",
  selectLanguageHeading: "உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்",
  getStarted: "தொடங்கவும் (Get Started)",
  howItWorksHeading: "ஸ்வரமித்ரா எப்படி உதவுகிறது",
  steps3: [
    "உங்கள் பிரச்சனையைப் பேசுங்கள்.",
    "அடுத்து என்ன செய்ய வேண்டும் என்பதை அறிந்துகொள்ளுங்கள்.",
    "உங்கள் முறையான கடிதத்தைப் பெறுங்கள்.",
  ],
  privacyHeading: "தனியுரிமை மற்றும் AI தகவல்",
  privacySession:
    "உங்கள் புகார் விவரங்கள் இந்த அமர்வில் மட்டுமே இருக்கும். தனிப்பட்ட புகார் தரவுத்தளத்தை நாங்கள் சேமிப்பதில்லை.",
  privacyAiNotice:
    "AI வழிகாட்டல், கடிதம் தயாரிப்பு அல்லது குரல் திருத்தத்திற்கு நீங்கள் வழங்கும் தகவல்கள் Google Gemini சேவை மூலம் செயல்படுத்தப்படுகின்றன.",
  stepperLabels: {
    home: "மொழி",
    record: "பேசுக",
    confirm: "உறுதி",
    guidance: "வழிகாட்டல்",
    letter: "கடிதம்",
  },
  back: "பின்செல்",
  retry: "மீண்டும் முயற்சி",
  cancel: "ரத்து செய்",
  confirmLabel: "உறுதி செய்",
  startOver: "புதிய புகார் தொடங்கவும்",
  startOverConfirm:
    "புதிய புகார் தொடங்க வேண்டுமா? தற்போதைய விவரங்களும் கடிதமும் அழிக்கப்படும்.",
  recordScreen: {
    heading: "உங்கள் பிரச்சனையைச் சொல்லுங்கள்",
    instruction: "என்ன நடந்தது என்பதை உங்கள் சொந்த மொழியில் இயல்பாகப் பேசுங்கள்.",
    tapToSpeak: "பேச மைக்கைத் தட்டவும்",
    tapToStop: "நிறுத்த மீண்டும் தட்டவும்",
    listeningStatus: "பதிவு நடைபெறுகிறது — கேட்கிறோம்...",
    idleStatus: "மைக் தயாராக உள்ளது. மேலே உள்ள பொத்தானைத் தட்டிப் பேசுங்கள்.",
    stoppingStatus: "பதிவு முடிகிறது...",
    liveSpeechLabel: "இப்போது கேட்கும் சொற்கள்",
    capturedTextLabel: "நீங்கள் பேசிய அல்லது தட்டச்சு செய்த பிரச்சனை",
    typeInsteadHeading: "தட்டச்சு செய்ய வேண்டுமா அல்லது மேலும் சேர்க்க வேண்டுமா?",
    typeInsteadPlaceholder:
      "உங்கள் பிரச்சனையைத் தமிழ் அல்லது ஆங்கிலத்தில் இங்கே தட்டச்சு செய்யலாம் அல்லது திருத்தலாம்...",
    clearAndRetry: "அழித்து மீண்டும் பேசுக",
    reviewButton: "என் பிரச்சனையைச் சரிபார்க்கவும்",
    examplePromptHeading: "தெரிந்தால் இந்த விவரங்களைச் சொல்லவும்",
    examplePromptText:
      "என்ன நடந்தது, எப்போது நடந்தது, தொகை, வங்கி அல்லது அலுவலகப் பெயர், மற்றும் விண்ணப்ப/குறிப்பு எண்.",
    browserSupportWarning:
      "இந்த உலாவியில் குரல் அறிதல் ஆதரவு இல்லை. கீழே தட்டச்சு செய்து அனைத்து வசதிகளையும் பயன்படுத்தலாம்.",
    languagePackCaveat:
      "குரல் அறிதல் உங்கள் உலாவி மற்றும் சாதனத்தின் மொழி ஆதரவைப் பொறுத்தது. அடுத்த திரையில் சொற்களைச் சரிபார்க்கவும்.",
    emptyTranscriptError:
      "தொடர்வதற்கு முன் உங்கள் பிரச்சனையைப் பேசவும் அல்லது தட்டச்சு செய்யவும்.",
    errors: {
      unsupported:
        "இந்த உலாவி குரல் அறிதலை ஆதரிக்கவில்லை. கீழே தட்டச்சு செய்யவும் அல்லது Chrome-இல் திறக்கவும்.",
      permissionDenied:
        "மைக்ரோஃபோன் அனுமதி மறுக்கப்பட்டது. உலாவி அமைப்புகளில் அனுமதி அளிக்கவும் அல்லது கீழே தட்டச்சு செய்யவும்.",
      noSpeech:
        "குரல் எதுவும் கேட்கவில்லை. மைக்கின் அருகில் பேசவும் அல்லது கீழே தட்டச்சு செய்யவும்.",
      audioCapture:
        "மைக்ரோஃபோன் கண்டறியப்படவில்லை. மைக் இணைக்கவும் அல்லது கீழே தட்டச்சு செய்யவும்.",
      network:
        "குரல் அறிதலில் இணையப் பிரச்சனை ஏற்பட்டது. இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.",
      aborted: "குரல் பதிவு நிறுத்தப்பட்டது.",
      unknown:
        "குரல் அறிதலில் பிழை ஏற்பட்டது. மீண்டும் பேசவும் அல்லது கீழே தட்டச்சு செய்யவும்.",
    },
  },
  confirmScreen: {
    heading: "உங்கள் விவரங்களை உறுதிப்படுத்தவும்",
    subtitle:
      "தயவுசெய்து கவனமாகப் படிக்கவும் அல்லது கேட்கவும். பெயர்கள், தேதிகள், தொகைகள் மற்றும் எண்களைச் சரிபார்க்கவும்.",
    transcriptLabel: "உங்கள் புகார் விவரம் (திருத்தலாம்)",
    detectedDetailsHeading: "கண்டறியப்பட்ட முக்கிய விவரங்கள்",
    detectedDetailsHelp:
      "நீங்கள் எளிதாகச் சரிபார்க்க இவை முன்னிலைப்படுத்தப்பட்டுள்ளன. எண்களையோ பெயர்களையோ நாங்கள் மாற்ற மாட்டோம்.",
    noDetailsDetected:
      "தேதிகள், தொகைகள் அல்லது விண்ணப்ப எண்கள் எதுவும் கண்டறியப்படவில்லை. இருந்தால் சேர்க்கலாம்.",
    detailTypes: {
      date: "தேதி / காலம்",
      amount: "தொகை",
      number_id: "எண் / ID",
      name: "பெயர்",
    },
    readAloud: "படித்துக் காட்டு",
    pauseSpeech: "இடைநிறுத்து",
    resumeSpeech: "தொடர்",
    stopSpeech: "நிறுத்து",
    speechPlaying: "படித்துக் காட்டுகிறது...",
    speechPaused: "வாசிப்பு இடைநிறுத்தப்பட்டது",
    speechUnsupported:
      "இந்த உலாவியில் குரல் வாசிப்பு இல்லை. மேலே உள்ள உரையை நேரடியாகப் படிக்கவும்.",
    noMatchingVoiceNote:
      "உங்கள் சாதனத்தில் தமிழ் குரல் இல்லாவிட்டால் உச்சரிப்பு தெளிவாக இல்லாமல் இருக்கலாம்.",
    editTranscript: "உரையைத் திருத்து",
    saveTranscriptEdit: "திருத்தம் முடிந்தது",
    recordAgain: "மீண்டும் பேசுக",
    confirmAndContinue: "உறுதிப்படுத்தித் தொடரவும்",
    confirmationCheckboxLabel:
      "என் விவரங்களைச் சரிபார்த்துவிட்டேன்; அவை சரியானவை என உறுதிப்படுத்துகிறேன்.",
    confirmNeededError:
      "தொடர்வதற்கு முன் மேலே உள்ள உறுதிப் பெட்டியைத் தேர்ந்தெடுக்கவும்.",
  },
  guidanceScreen: {
    heading: "உங்கள் பிரச்சனை மற்றும் அடுத்த படிகள்",
    subtitle: "நீங்கள் உறுதிப்படுத்திய விவரங்களின் அடிப்படையில் பொதுவான வழிகாட்டல்.",
    loadingMessage: "உங்கள் பிரச்சனையை ஆராய்ந்து வழிகாட்டல் தயாரிக்கப்படுகிறது...",
    listenGuidance: "வழிகாட்டலைக் கேட்கவும்",
    identifiedProblem: "கண்டறியப்பட்ட பிரச்சனை",
    categoryLabel: "பிரச்சனை வகை",
    relevantOffice: "தொடர்பு கொள்ள வேண்டிய அலுவலகம்",
    recommendedNextSteps: "பரிந்துரைக்கப்படும் அடுத்த படிகள்",
    requiredDocuments: "தேவைப்படக்கூடிய ஆவணங்கள்",
    whatToExplain: "அலுவலகத்தில் விளக்க வேண்டியவை",
    typicalTimeline: "பதில் கால அளவு தகவல்",
    escalationOptions: "மேல்முறையீட்டு வழிகள்",
    officialLinks: "அதிகாரப்பூர்வ இணையதளங்கள்",
    noLinksNote:
      "சரியான முகவரி, தொலைபேசி எண் மற்றும் விதிகளுக்குத் தொடர்புடைய அரசு/நிறுவன அதிகாரப்பூர்வ தளத்தைப் பார்க்கவும்.",
    uncertainNotice:
      "சரியான துறையைக் கண்டறிய இன்னும் சிறிது விவரம் தேவைப்படலாம்.",
    addClarificationButton: "கூடுதல் விவரம் சேர்க்கவும்",
    generateLetterButton: "என் கடிதத்தை உருவாக்கவும்",
    aiConfigHint:
      "சேவையகத்தில் LLM_API_KEY மற்றும் LLM_MODEL அமைக்கப்பட்டுள்ளதா எனச் சரிபார்க்கவும்.",
    followUpChat: {
      heading: "குரல் உரையாடலைத் தொடரவும்",
      subtitle:
        "கடிதம் தயாரிக்கும் முன் ஆவணங்கள் அல்லது அலுவலக படிகள் பற்றி மேலும் கேள்விகள் கேளுங்கள்.",
      speakQuestion: "பேசி கேளுங்கள்",
      stopSpeaking: "மைக்கை நிறுத்து",
      typePlaceholder: "குரல் அல்லது தட்டச்சு மூலம் தொடர் கேள்வியைக் கேளுங்கள்...",
      sendButton: "அனுப்பு",
      thinkingStatus: "பதில் தயாராகிறது...",
      listenReply: "கேளுங்கள்",
      suggestions: [
        "என்ன ஆவணங்கள் கொண்டு செல்ல வேண்டும்?",
        "பதில் வரவில்லை என்றால் என்ன செய்வது?",
        "முதலில் எந்த அலுவலகத்திற்குச் செல்ல வேண்டும்?",
      ],
    },
  },
  letterScreen: {
    heading: "உங்கள் முறையான கடிதம்",
    subtitle:
      "சரிபார்க்கவும், [Blank] இடங்களை நிரப்பவும், குரல் அல்லது விசைப்பலகை மூலம் திருத்திப் பதிவிறக்கவும்.",
    loadingMessage: "நீங்கள் வழங்கிய உண்மையான விவரங்களை மட்டும் கொண்டு கடிதம் எழுதப்படுகிறது...",
    formatBadgeLabel: "கடித வடிவம்",
    subjectLabel: "பொருள் (Subject)",
    bodyLabel: "முறையான கடிதம்",
    blankWarningBanner:
      "சமர்ப்பிக்கும் முன் மஞ்சள் நிற [Blank] இடங்களில் உங்கள் விவரங்களைத் தவறாமல் நிரப்பவும்.",
    blankPreviewHeading: "[Blank] இடங்களின் பார்வை",
    editManuallyToggle: "கைமுறையாகத் திருத்து",
    previewToggle: "[Blank] இடங்களைக் காட்டு",
    missingInfoHeading: "விடுபட்ட தகவல்கள் உதவியாளர்",
    missingInfoComplete:
      "நன்று! விடுபட்ட தகவல்கள் எதுவும் இல்லை. இருப்பினும் முழு கடிதத்தையும் கவனமாகப் படிக்கவும்.",
    missingPromptPrefix: "உங்கள்",
    missingPromptSuffix: "விவரம் இல்லை. இப்போது சொல்ல விரும்புகிறீர்களா?",
    speakAnswer: "பதிலைப் பேசுங்கள்",
    stopSpeakingAnswer: "கேட்பதை நிறுத்து",
    typeAnswerPlaceholder: "அல்லது இங்கே தட்டச்சு செய்யவும்...",
    capturedAnswerHeading: "பெற்ற விவரம் — உறுதிப்படுத்தவும்",
    readBackButton: "திரும்பக் கேட்கவும்",
    confirmAndUpdateLetter: "உறுதிப்படுத்தி கடிதத்தை மேம்படுத்து",
    reenterAnswer: "மாற்றி மீண்டும் உள்ளிடு",
    voiceEditHeading: "குரல் அல்லது உரை கட்டளை மூலம் கடிதத்தைத் திருத்தவும்",
    voiceEditHelp:
      "சுருக்கவும், Undo செய்யவும், படித்துக் காட்டவும் அல்லது விவரம் சேர்க்கவும் கூறலாம். எண்கள் மாறும் முன் உங்கள் உறுதி கேட்கப்படும்.",
    voiceEditExamples: [
      "Make it shorter",
      "Make it more formal",
      "Add application number 4521",
      "Change the amount to 5000",
      "Remove the last paragraph",
      "Undo",
      "Read the letter",
    ],
    speakCommand: "திருத்தக் கட்டளை பேசுக",
    stopCommand: "கேட்பதை நிறுத்து",
    commandPlaceholder: "அல்லது இங்கே கட்டளையைத் தட்டச்சு செய்யவும்...",
    applyCommand: "கட்டளையைப் பயன்படுத்து",
    undo: "பின்செல் (Undo)",
    readLetter: "கடிதத்தைப் படித்துக் காட்டு",
    pendingConfirmHeading: "முக்கிய மாற்றத்தை உறுதிப்படுத்தவும்",
    confirmChangeButton: "உறுதிப்படுத்தி மாற்றவும்",
    actionsHeading: "உங்கள் கடிதத்தைப் பயன்படுத்தவும்",
    copyLetter: "முழு கடிதத்தையும் நகலெடு",
    copiedSuccess: "கடிதம் நகலெடுக்கப்பட்டது!",
    copyFailed:
      "தானாக நகலெடுக்க முடியவில்லை. கடிதப் பெட்டியிலிருந்து தேர்ந்தெடுத்து நகலெடுக்கவும்.",
    downloadTxt: ".txt பதிவிறக்கு",
    downloadWord: "Word (.doc) பதிவிறக்கு",
    downloadPdf: "PDF பதிவிறக்கு",
    downloadFailed: "இந்த உலாவியில் பதிவிறக்க முடியவில்லை.",
    shareWhatsapp: "WhatsApp-இல் பகிரவும்",
    shareGmail: "Gmail-இல் பகிரவும்",
    whatsappLongNote:
      "கடிதம் நீளமாக உள்ளது. WhatsApp திறக்கும்போது உரை வெட்டப்பட்டால், கடிதத்தை நகலெடுத்து ஒட்டவும்.",
    whatsappOpenNote:
      "WhatsApp திறப்பது செய்தியைத் தயாரிக்க மட்டுமே — ஸ்வரமித்ரா உங்கள் சார்பில் அனுப்பாது.",
    startNewComplaint: "புதிய புகார் தொடங்கவும்",
    disclaimer:
      "SwarMitra helps you prepare formal letters and understand general next steps. It does not provide legal advice or submit applications on your behalf. Please verify official requirements before submitting your letter. (ஸ்வரமித்ரா கடிதம் தயாரிக்க மட்டுமே உதவுகிறது; சட்ட ஆலோசனை வழங்காது மற்றும் உங்கள் சார்பில் விண்ணப்பங்களைச் சமர்ப்பிக்காது.)",
  },
  apiErrors: {
    notConfigured:
      "சேவையகத்தில் AI சேவை அமைக்கப்படவில்லை. LLM_API_KEY மற்றும் LLM_MODEL ஐ அமைக்கவும்.",
    authError:
      "Gemini API திறவுகோல் நிராகரிக்கப்பட்டது. LLM_API_KEY ஐச் சரிபார்க்கவும்.",
    rateLimited:
      "AI சேவை தற்போது பரபரப்பாக உள்ளது. சில வினாடிகள் கழித்து மீண்டும் முயற்சிக்கவும்.",
    invalidResponse:
      "AI தவறான வடிவத்தில் பதில் அளித்தது. தயவுசெய்து மீண்டும் முயற்சிக்கவும்.",
    unavailable:
      "AI சேவையைத் தொடர்பு கொள்ள முடியவில்லை. இணைய இணைப்பைச் சரிபார்க்கவும்.",
    network: "இணையப் பிழை ஏற்பட்டது. மீண்டும் முயற்சிக்கவும்.",
  },
};

const BUNDLES: Record<LanguageCode, TranslationBundle> = {
  "te-IN": TE_BUNDLE,
  "hi-IN": HI_BUNDLE,
  "ta-IN": TA_BUNDLE,
  "en-IN": EN_BUNDLE,
};

export function getTranslations(language: LanguageCode): TranslationBundle {
  return BUNDLES[language] ?? EN_BUNDLE;
}
