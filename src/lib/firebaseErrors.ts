import { FirebaseError } from "firebase/app";

export function getAuthErrorMessage(error: unknown): string {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case "auth/invalid-email":
        return "That email address doesn't look right.";
      case "auth/user-disabled":
        return "This account has been disabled. Contact your administrator.";
      case "auth/user-not-found":
      case "auth/invalid-credential":
        return "We couldn't find an account with those details.";
      case "auth/wrong-password":
        return "Incorrect password. Please try again.";
      case "auth/email-already-in-use":
        return "An account already exists with this email. Try logging in instead.";
      case "auth/weak-password":
        return "Please choose a stronger password (at least 6 characters).";
      case "auth/too-many-requests":
        return "Too many attempts. Please wait a moment and try again.";
      case "auth/popup-closed-by-user":
      case "auth/cancelled-popup-request":
        return "The sign-in popup was closed before finishing. Please try again.";
      case "auth/popup-blocked":
        return "Your browser blocked the sign-in popup. Please allow popups and try again.";
      case "auth/account-exists-with-different-credential":
        return "An account already exists using a different sign-in method.";
      case "auth/network-request-failed":
        return "Network error. Please check your connection and try again.";
      case "auth/operation-not-allowed":
        return "This sign-in method isn't enabled yet. Please contact your administrator.";
      default:
        return "Something went wrong. Please try again.";
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
}
