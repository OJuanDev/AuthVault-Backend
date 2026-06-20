import { OAuth2Client } from 'google-auth-library';
import { config } from '../config/index.js';

const googleClient = new OAuth2Client(config.GOOGLE_CLIENT_ID);

export const verifyGoogleToken = async (idToken) => {
  const ticket = await googleClient.verifyIdToken({
    idToken,
    audience: config.GOOGLE_CLIENT_ID,
  });
  const payload = ticket.getPayload();
  return { providerId: payload.sub, email: payload.email, name: payload.name };
};

export const getGithubUser = async (code) => {
  // Fluxo de troca de code por access_token no GitHub API
  const resToken = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      client_id: config.GITHUB_CLIENT_ID,
      client_secret: config.GITHUB_CLIENT_SECRET,
      code
    })
  });
  const tokenData = await resToken.json();

  const resUser = await fetch('https://api.github.com/user', {
    headers: { Authorization: `Bearer ${tokenData.access_token}` }
  });
  const userData = await resUser.json();
  
  return { providerId: String(userData.id), email: userData.email || `${userData.login}@github.local`, name: userData.name || userData.login };
};