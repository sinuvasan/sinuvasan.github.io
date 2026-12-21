/* Online quiz settings. Fill these in after the one-time setup (tools/quiz/SETUP.md).
   Both values are public by design: every request still needs a verified
   university Google sign-in, and the answer key stays in your private Sheet. */
window.QUIZ_CONFIG = {
  // OAuth client ID from Google Cloud Console (ends in .apps.googleusercontent.com)
  clientId: "",
  // Web app URL from Apps Script → Deploy (ends in /exec)
  scriptUrl: "",
  // Student account domain (sign-in hint and message)
  domain: "vitapstudent.ac.in",
};
