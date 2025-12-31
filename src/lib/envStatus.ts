type EnvIssue = {
  service: string;
  ok: boolean;
  message: string;
  blocking: boolean;
};

const getEnv = (key: string) => import.meta.env[key as keyof ImportMetaEnv] as string | undefined;

export const getGeminiIssue = (): EnvIssue => {
  const offline = getEnv("VITE_OFFLINE_MODE") === "true";
  const key = getEnv("VITE_GEMINI_API_KEY");
  if (offline) return { service: "Gemini", ok: true, blocking: false, message: "Offline mode enabled; AI calls skipped." };
  if (!key) return { service: "Gemini", ok: false, blocking: true, message: "VITE_GEMINI_API_KEY missing. Provide a key or enable VITE_OFFLINE_MODE=true." };
  return { service: "Gemini", ok: true, blocking: false, message: "Gemini ready." };
};

export const getClerkIssue = (): EnvIssue => {
  const key = getEnv("VITE_CLERK_PUBLISHABLE_KEY");
  if (!key) return { service: "Clerk", ok: false, blocking: true, message: "VITE_CLERK_PUBLISHABLE_KEY missing." };
  return { service: "Clerk", ok: true, blocking: false, message: "Clerk ready." };
};

export const getFirebaseIssue = (): EnvIssue => {
  const required = [
    "VITE_FIREBASE_API_KEY",
    "VITE_FIREBASE_AUTH_DOMAIN",
    "VITE_FIREBASE_PROJECT_ID",
    "VITE_FIREBASE_STORAGE_BUCKET",
    "VITE_FIREBASE_MESSAGING_SENDER_ID",
    "VITE_FIREBASE_APP_ID",
  ];
  const missing = required.filter((k) => !getEnv(k));
  if (missing.length) {
    return {
      service: "Firebase",
      ok: false,
      blocking: true,
      message: `Missing Firebase env vars: ${missing.join(", ")}`,
    };
  }
  return { service: "Firebase", ok: true, blocking: false, message: "Firebase ready." };
};

export const getHuggingFaceIssue = (): EnvIssue => {
  const key = getEnv("VITE_HF_API_KEY");
  if (!key) return { service: "HuggingFace", ok: false, blocking: false, message: "VITE_HF_API_KEY missing (feature-level warning)." };
  return { service: "HuggingFace", ok: true, blocking: false, message: "HuggingFace ready." };
};

export const getEnvIssues = (): EnvIssue[] => [
  getGeminiIssue(),
  getClerkIssue(),
  getFirebaseIssue(),
  getHuggingFaceIssue(),
];

export const getBlockingIssues = () => getEnvIssues().filter((i) => i.blocking && !i.ok);
