import * as AuthSession from 'expo-auth-session';
import { getAuth, signInWithCredential, GoogleAuthProvider } from 'firebase/auth';
import { firebaseConfig } from '../firebaseConfig';

// TODO: Replace with your real webClientId from Google Cloud Console (OAuth 2.0 Client IDs)
const webClientId = 'YOUR_WEB_CLIENT_ID.apps.googleusercontent.com';

export async function signInWithGoogleExpo() {
  try {
    const redirectUri = AuthSession.makeRedirectUri();
    
    const request = new AuthSession.AuthRequest({
      clientId: webClientId,
      scopes: ['openid', 'profile', 'email'],
      redirectUri,
      responseType: AuthSession.ResponseType.IdToken,
    });

    const result = await request.promptAsync({
      authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
    });

    if (result.type !== 'success' || !result.params?.id_token) {
      throw new Error('Google sign-in cancelled');
    }

    const { id_token } = result.params;
    const auth = getAuth();
    const credential = GoogleAuthProvider.credential(id_token);
    const userCredential = await signInWithCredential(auth, credential);
    return userCredential.user;
  } catch (error) {
    throw error;
  }
}
