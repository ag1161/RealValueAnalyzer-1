import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Express } from "express";
import session from "express-session";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { storage } from "./storage";
import { db } from "./db";
import { users, User as SelectUser } from "@shared/schema";
import { eq } from "drizzle-orm";
import { generateVerificationCode, sendVerificationEmail } from "./email";

declare global {
  namespace Express {
    interface User extends SelectUser {}
  }
}

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string) {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

export function setupAuth(app: Express) {
  const sessionSecret = process.env.SESSION_SECRET || "real-estate-investment-analysis-tool-secret";
  
  const sessionSettings: session.SessionOptions = {
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    store: storage.sessionStore,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24 * 7, // 1 week
    }
  };

  app.set("trust proxy", 1);
  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        if (!user || !(await comparePasswords(password, user.password))) {
          return done(null, false);
        } else {
          return done(null, user);
        }
      } catch (error) {
        return done(error);
      }
    }),
  );

  passport.serializeUser((user, done) => done(null, user.id));
  
  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (error) {
      done(error, null);
    }
  });

  app.post("/api/register", async (req, res, next) => {
    try {
      console.log("Register request received:", { 
        username: req.body.username,
        email: req.body.email,
        hasPhoneNumber: !!req.body.phoneNumber,
        // Don't log password for security reasons
        hasPassword: !!req.body.password
      });
      
      const existingUser = await storage.getUserByUsername(req.body.username);
      if (existingUser) {
        console.log("Registration failed: Username already exists");
        return res.status(400).json({ message: "Username already exists" });
      }

      // Check for existing email
      const existingEmail = await db.select().from(users).where(eq(users.email, req.body.email));
      if (existingEmail.length > 0) {
        console.log("Registration failed: Email already exists");
        return res.status(400).json({ message: "Email address already exists" });
      }

      try {
        // Generate verification code if phone number is provided
        let verificationCode = null;
        let verificationCodeExpiry = null;
        
        if (req.body.phoneNumber) {
          verificationCode = generateVerificationCode();
          // Set expiry to 30 minutes from now
          verificationCodeExpiry = new Date(Date.now() + 30 * 60 * 1000);
          
          // Send verification email
          const emailSent = await sendVerificationEmail(req.body.email, verificationCode);
          if (!emailSent) {
            console.error("Failed to send verification email");
            // Continue registration process even if email fails
          } else {
            console.log("Verification email sent successfully");
          }
        }

        const user = await storage.createUser({
          ...req.body,
          password: await hashPassword(req.body.password),
          verificationCode,
          verificationCodeExpiry,
          isVerified: false
        });
        
        console.log("User created successfully:", { id: user.id, username: user.username });

        req.login(user, (err) => {
          if (err) {
            console.error("Login after registration failed:", err);
            return next(err);
          }
          console.log("User logged in automatically after registration");
          res.status(201).json(user);
        });
      } catch (dbError: any) {
        console.error("Database error during user creation:", dbError);
        return res.status(500).json({ 
          message: `Database error: ${dbError.message || "Unknown database error"}` 
        });
      }
    } catch (error) {
      console.error("Unexpected error during registration:", error);
      next(error);
    }
  });

  app.post("/api/login", (req, res, next) => {
    passport.authenticate("local", (err, user, info) => {
      if (err) {
        console.error("Passport authentication error:", err);
        return res.status(500).json({ message: "Internal server error during authentication" });
      }
      
      if (!user) {
        console.log("Login failed: Invalid username or password");
        return res.status(401).json({ message: "Invalid username or password" });
      }
      
      req.login(user, (loginErr) => {
        if (loginErr) {
          console.error("Error in login after authentication:", loginErr);
          return res.status(500).json({ message: "Error during login process" });
        }
        return res.status(200).json(user);
      });
    })(req, res, next);
  });

  app.post("/api/logout", (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.sendStatus(200);
    });
  });

  app.get("/api/user", (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    res.json(req.user);
  });
  
  // Endpoint for phone verification
  app.post("/api/verify-phone", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const { verificationCode } = req.body;
    if (!verificationCode) {
      return res.status(400).json({ message: "Verification code is required" });
    }
    
    try {
      const user = req.user as SelectUser;
      
      // Check if verification is needed
      if (user.isVerified) {
        return res.status(400).json({ message: "Phone already verified" });
      }
      
      // Check if code matches and is not expired
      if (!user.verificationCode) {
        return res.status(400).json({ message: "No verification code found for this user" });
      }
      
      // Check if code is expired
      if (user.verificationCodeExpiry && new Date(user.verificationCodeExpiry) < new Date()) {
        return res.status(400).json({ message: "Verification code has expired" });
      }
      
      // Check if code matches
      if (user.verificationCode !== verificationCode) {
        return res.status(400).json({ message: "Invalid verification code" });
      }
      
      // Update user as verified
      const updatedUser = await db.update(users)
        .set({ 
          isVerified: true,
          verificationCode: null, 
          verificationCodeExpiry: null 
        })
        .where(eq(users.id, user.id))
        .returning();
      
      if (updatedUser.length === 0) {
        return res.status(500).json({ message: "Failed to update user verification status" });
      }
      
      // Update session
      req.login(updatedUser[0], (err) => {
        if (err) {
          console.error("Error updating session after verification:", err);
          return res.status(500).json({ message: "Error updating session" });
        }
        return res.status(200).json({ message: "Phone verified successfully" });
      });
    } catch (error) {
      console.error("Error during phone verification:", error);
      return res.status(500).json({ message: "Internal server error during verification" });
    }
  });
  
  // Endpoint to resend verification code
  app.post("/api/resend-verification", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    try {
      const user = req.user as SelectUser;
      
      // Check if verification is needed
      if (user.isVerified) {
        return res.status(400).json({ message: "Phone already verified" });
      }
      
      // Generate new verification code
      const verificationCode = generateVerificationCode();
      const verificationCodeExpiry = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
      
      // Update user with new code
      const updatedUser = await db.update(users)
        .set({ 
          verificationCode, 
          verificationCodeExpiry 
        })
        .where(eq(users.id, user.id))
        .returning();
      
      if (updatedUser.length === 0) {
        return res.status(500).json({ message: "Failed to update verification code" });
      }
      
      // Send verification email
      const emailSent = await sendVerificationEmail(user.email, verificationCode);
      if (!emailSent) {
        return res.status(500).json({ message: "Failed to send verification email" });
      }
      
      // Update session
      req.login(updatedUser[0], (err) => {
        if (err) {
          console.error("Error updating session after sending new code:", err);
          return res.status(500).json({ message: "Error updating session" });
        }
        return res.status(200).json({ message: "Verification code sent successfully" });
      });
    } catch (error) {
      console.error("Error resending verification code:", error);
      return res.status(500).json({ message: "Internal server error when resending code" });
    }
  });
}
