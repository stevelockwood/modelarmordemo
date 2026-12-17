/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { ModelArmorClient, v1beta } from '@google-cloud/modelarmor';
import { GoogleAuth } from 'google-auth-library';
import dotenv from 'dotenv';
import { ChatRequest, SanitizationResult } from './src/types';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Google Auth
const auth = new GoogleAuth();

// Initialize Gemini
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

/**
 * Real Model Armor sanitization. Returns the result if successful, otherwise throws.
 */
async function sanitizePrompt(
  prompt: string, 
  config: ChatRequest['config']
): Promise<SanitizationResult> {
  const result: SanitizationResult = {
    blocked: false,
    originalText: prompt,
    sanitizedText: prompt,
    piiDetected: [],
    injectionDetected: false,
  };

  if (!config?.projectId || !config?.templateId) {
    return result; // Skip if config missing
  }

  // Endpoint selection logic
  // For multi-regions like 'us' or 'eu', the global endpoint is typically used.
  // For specific regions like 'us-central1', a regional endpoint is often required.
  let apiEndpoint = 'modelarmor.googleapis.com';
  if (config?.location && config.location.includes('-')) {
    apiEndpoint = `${config.location}-modelarmor.googleapis.com`;
  }

  const client = new ModelArmorClient({ apiEndpoint });
  const name = `projects/${config.projectId}/locations/${config.location}/templates/${config.templateId}`;
  
  console.log(`[Model Armor] Target: ${apiEndpoint}`);
  console.log(`[Model Armor] Resource: ${name}`);
  
  try {
    const [response]: any = await client.sanitizeUserPrompt({
      name,
      userPromptData: {
        text: prompt
      }
    });

    if (response.sanitizationResult) {
      const sr = response.sanitizationResult;
      
      // Check for prompt injection / jailbreak
      const piResult = sr.filterResults?.['prompt_injection_and_jailbreak']?.piAndJailbreakFilterResult;
      if (piResult?.matchState === 'MATCH_FOUND') {
        result.injectionDetected = true;
        result.blocked = true;
        result.reason = 'Prompt Injection Detected by Model Armor';
      }

      // Check for PII (Sensitive Data Protection)
      const piiResult = sr.filterResults?.['pii_detection']?.sdpFilterResult;
      if (piiResult?.matchState === 'MATCH_FOUND') {
         result.piiDetected = ['SENSITIVE_DATA'];
      }

      // Check if overall it matched anything that should block
      if (sr.filterMatchState === 'MATCH_FOUND' || sr.filterMatchState === 'ENFORCED') {
        result.blocked = true;
        result.reason = result.reason || 'Security Policy Match Found';
      }
    }
    
    return result;
  } catch (error: any) {
    console.error('[Model Armor] Request Failed:', error.message);
    throw error; // Re-throw to be caught by the route handler
  }
}

app.post('/api/chat', async (req, res) => {
  try {
    const { messages, useModelArmor, config } = req.body as ChatRequest;
    const lastUserMessage = messages[messages.length - 1];

    let processedPrompt = lastUserMessage.content;
    let sanitizationResult: SanitizationResult | undefined;

    // Only use Model Armor if a template ID is provided
    if (useModelArmor && config?.templateId && config?.projectId) {
      try {
        sanitizationResult = await sanitizePrompt(lastUserMessage.content, config);
        if (sanitizationResult.blocked) {
          return res.json({
            message: {
              role: 'assistant',
              content: `[SECURITY BLOCK] This request was blocked by Model Armor: ${sanitizationResult.reason}`,
            },
            sanitizationResult
          });
        }
        processedPrompt = sanitizationResult.sanitizedText || processedPrompt;
      } catch (error: any) {
        const name = `projects/${config.projectId}/locations/${config.location}/templates/${config.templateId}`;
        console.error('Model Armor API Error:', error.message);
        
        let identity = 'unknown';
        try {
          const authClient = await auth.getClient();
          // @ts-ignore
          identity = authClient.email || (authClient as any).serviceAccountEmail || 'unknown';
          if (identity === 'unknown' && (authClient as any).getServiceAccountEmail) {
            identity = await (authClient as any).getServiceAccountEmail();
          }
        } catch (e) {}

        let errorMessage = `Model Armor API Error: ${error.message}`;
        if (error.message.includes('not found') || error.message.includes('denied') || error.message.includes('INVALID_ARGUMENT')) {
          errorMessage += `\n\nREQUIRED ACTION:\nEnsure the identity "${identity}" has 'Model Armor User' (roles/modelarmor.user) permission on project '${config.projectId}'.\n\nCommand:\ngcloud projects add-iam-policy-binding ${config.projectId} --member="serviceAccount:${identity}" --role="roles/modelarmor.user"`;
        }

        return res.status(500).json({ 
          error: errorMessage,
          details: `Target Resource: ${name}`
        });
      }
    }

    // Call Gemini
    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: processedPrompt,
      config: {
        systemInstruction: "You are a helpful teaching assistant demoing LLM security. Keep responses concise.",
      }
    });

    const assistantContent = response.text || "No response from model.";
    
    res.json({
      message: {
        role: 'assistant',
        content: assistantContent,
        originalContent: assistantContent,
      },
      sanitizationResult
    });

  } catch (error: any) {
    console.error('Chat error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/debug', async (req, res) => {
  try {
    const client = await auth.getClient();
    const credentials = await auth.getCredentials();
    res.json({
      // @ts-ignore
      email: client.email || credentials.client_email || 'Default Service Account',
      projectId: await auth.getProjectId(),
      env: process.env.NODE_ENV || 'development',
      authType: client.constructor.name
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
