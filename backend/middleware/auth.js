import dotenv from "dotenv";
import { auth } from "express-openid-connect";

dotenv.config();

// Auth0 configuration
const config = {
  authRequired: false,
  auth0Logout: true,
  secret: process.env.SECRET,
  baseURL: process.env.BASE_URL,
  clientID: process.env.CLIENT_ID,
  issuerBaseURL: process.env.ISSUER_BASE_URL,
};
export const authMiddleware = auth(config);
